import {
  BadRequestException,
  ConflictException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { CreateShopDto } from './dto/create-shop.dto';
import { Shop } from './entities/shop.entity';
import {
  FindOneOptions,
  Repository,
  SelectQueryBuilder,
  getManager,
  getRepository,
} from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { UserRole } from '../users/enums';
import { UsersService } from '../users/users.service';
import { DbTransactionService } from '../common/services/db-transaction';
import { CloudinaryService } from '../cloudinary/cloudinary.service';
import { UpdateShopDto } from './dto/update-shop.dto';
import { KulImage } from '../images/entities/kul-image.entity';
import { PhoneNumber } from '../phone-numbers/entities/phone-number.entity';
import { User } from '../users/entities/user.entity';
import { FindShopsQueryDto } from './dto/find-shops-query.dto';
import { getPaginationOptions } from '../common/utils/pagination.util';
import { ActiveUserData } from 'src/iam/interfaces/active-user-data.interface';
import { CategoriesService } from '../categories/categories.service';
import { PopularityService } from 'src/popularity/popularity.service';
import { AddShopImagesDto } from './dto/add-shop-images.dto';
import { ImagesService } from '../images/images.service';
import { CloudinaryResponse } from '../cloudinary/interfaces/cloudinary-response';
import { ImageOwnerType } from '../images/enums';

@Injectable()
export class ShopsService {
  constructor(
    @InjectRepository(Shop)
    private readonly shopRepository: Repository<Shop>,
    private readonly imagesService: ImagesService,
    private readonly usersService: UsersService,
    private readonly dbTransactionService: DbTransactionService,
    private readonly cloudinaryService: CloudinaryService,
    private readonly categoriesService: CategoriesService,
  ) {}

  async create(createShopDto: CreateShopDto) {
    const { userId, categoriesIds, ...shopData } = createShopDto;
    const user = await this.usersService.findOneById(userId);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (user.roles.includes(UserRole.SHOP)) {
      throw new ConflictException('User is already a shop');
    }

    if (!categoriesIds.length) {
      throw new BadRequestException('Categories are required');
    }

    const categories = await this.categoriesService.findAllByIds(categoriesIds);

    if (categories.length !== categoriesIds.length) {
      throw new BadRequestException('Some categories were not found');
    }

    try {
      return await this.dbTransactionService.runInTransaction(
        async (queryRunner) => {
          user.roles.push(UserRole.SHOP);
          await queryRunner.manager.save(user);

          const newShop = this.shopRepository.create({
            ...shopData,
            categories,
          });

          // Create a new PhoneNumber entity and associate it with the shop
          const phoneNumber = new PhoneNumber();
          const savedPhoneNumber = await queryRunner.manager.save(phoneNumber);

          newShop.phoneNumbers = [savedPhoneNumber];
          newShop.user = user;

          return await queryRunner.manager.save(newShop);
        },
      );
    } catch (err) {
      console.error(err);
      throw new InternalServerErrorException('Failed to create shop');
    }
  }

  // async findAll(
  //   params: FindShopsQueryDto = {},
  // ): Promise<FindManyResponse<Shop>> {
  //   const { offset = 0, limit = 10 } = params;

  //   const options = getPaginationOptions<Shop>(params);

  //   // if (params.orderBy === 'popularity') {
  //   //   options.order = 'something';
  //   // }

  //   options.skip = offset || 0;
  //   options.take = limit || 10;

  //   const [data, total] = await this.shopRepository.findAndCount(options);

  //   return { data, total, offset, limit };
  // }

  async findAll(
    params: FindShopsQueryDto = {},
  ): Promise<FindManyResponse<Shop>> {
    const { offset = 0, limit = 10, orderBy } = params;

    const queryBuilder: SelectQueryBuilder<Shop> = getRepository(Shop)
      .createQueryBuilder('shop')
      .leftJoin('shop.popularity', 'popularity')
      .addSelect('popularity.totalViews', 'popularity_totalViews')
      .groupBy('shop.id');

    queryBuilder.skip(offset).take(limit);

    if (orderBy === 'popularity') {
      queryBuilder.addOrderBy('popularity_totalViews', 'DESC');
    } else if (orderBy) {
      queryBuilder.addOrderBy(`shop.${orderBy}`, 'ASC');
    }

    const [data, total] = await queryBuilder.getManyAndCount();

    return { data, total, offset, limit };
  }

  findOneById(
    id: string,
    options: FindOneOptions<Shop> = {},
  ): Promise<Shop | null> {
    return this.shopRepository.findOne({
      where: { id },
      ...options,
    });
  }

  findOneByUserId(
    userId: string,
    options: FindOneOptions<Shop> = {},
  ): Promise<Shop | null> {
    return this.shopRepository.findOne({
      where: { user: { id: userId } },
      ...options,
    });
  }

  async updateShopById(
    id: string,
    { coverId, categoriesIds, ...dto }: UpdateShopDto,
  ): Promise<Shop> {
    const shop = await this.findOneById(id);
    if (!shop) throw new NotFoundException();

    const updatedShop = this.shopRepository.merge(shop, dto);

    if (typeof coverId === 'number') {
      const cover = await this.imagesService.findOneByShopId(coverId, shop.id);
      if (!cover) throw new BadRequestException('Cover image not found');
      updatedShop.coverId = cover.id;
    }

    if (categoriesIds?.length) {
      const categories = await this.categoriesService.findAllByIds(
        categoriesIds,
      );
      if (categories.length !== categoriesIds.length) {
        throw new BadRequestException('Some categories were not found');
      }
      updatedShop.categories = categories;
    }

    return this.shopRepository.save(updatedShop);
  }

  async updateShopAsAdmin(
    dto: UpdateShopDto,
    user: ActiveUserData,
  ): Promise<Shop> {
    const shop = await this.findOneByUserId(user.sub);
    if (!shop) throw new NotFoundException();

    return this.updateShopById(shop.id, dto);
  }

  async removeById(id: string): Promise<void> {
    const shop = await this.shopRepository.findOne({
      where: { id },
      relations: ['user', 'phoneNumbers'],
    });

    if (!shop?.user) {
      throw new NotFoundException('Shop not found');
    }

    const publicIds = shop.images?.map((image) => image.publicId) || [];

    await this.dbTransactionService.runInTransaction(async (runner) => {
      const userRepository = runner.manager.getRepository(User);
      const shopRepository = runner.manager.getRepository(Shop);
      const phoneNumberRepository = runner.manager.getRepository(PhoneNumber);
      const user = shop.user;
      if (!user) throw new NotFoundException();
      user.roles = user.roles.filter((role) => role !== UserRole.SHOP);
      user.shop = null as any;

      await userRepository.save(user);
      await shopRepository.remove(shop);

      const phoneNumbers = shop.phoneNumbers;
      if (phoneNumbers) {
        await phoneNumberRepository.remove(phoneNumbers);
      }
    });

    if (publicIds.length > 0) {
      for (const publicId of publicIds) {
        if (publicId) {
          await this.cloudinaryService.deleteFile(publicId);
        }
      }
    }

    return;
  }

  async addImagesAsAdmin(
    { images }: AddShopImagesDto,
    user: ActiveUserData,
  ): Promise<Shop> {
    const shop = await this.findOneByUserId(user.sub);
    if (!shop) throw new NotFoundException();

    const uploadedImages: CloudinaryResponse[] = [];
    for (const image of images) {
      const uploadedImage = await this.cloudinaryService.uploadFile(image);
      uploadedImages.push(uploadedImage);
    }

    const newImages: KulImage[] = [];
    if (shop.images) newImages.push(...shop.images);
    uploadedImages.forEach((image) => {
      newImages.push(
        KulImage.create({
          publicId: image.public_id,
          url: image.url,
          ownerType: ImageOwnerType.SHOP,
        }),
      );
    });

    const updatedShop = this.shopRepository.merge(shop, { images: newImages });
    try {
      return this.shopRepository.save(updatedShop);
    } catch (error) {
      console.error(error);
      for (const image of uploadedImages) {
        await this.cloudinaryService.deleteFile(image.public_id);
      }
      throw new InternalServerErrorException('Failed to add images');
    }
  }

  async removeImageById(id: number, user: ActiveUserData): Promise<void> {
    const shop = await this.shopRepository.findOne({
      where: { user: { id: user.sub } },
      relations: ['images'],
      loadEagerRelations: false,
    });

    if (!shop) {
      throw new NotFoundException('Shop not found');
    }

    const imageToRemove = shop.images?.find((image) => image.id === id);

    if (!imageToRemove) {
      throw new NotFoundException('Image not found');
    }

    await this.dbTransactionService.runInTransaction(async (runner) => {
      const imageRepository = runner.manager.getRepository(KulImage);
      shop.images = shop.images?.filter((image) => image.id !== id);
      await runner.manager.save(shop);
      await imageRepository.remove(imageToRemove);
    });
  }
}
