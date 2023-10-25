import {
  BadRequestException,
  ConflictException,
  Injectable,
  InternalServerErrorException,
  Logger,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { CreateShopDto } from './dto/create-shop.dto';
import { Shop } from './entities/shop.entity';
import { FindOneOptions, Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { UserRole } from '../users/enums';
import { UsersService } from '../users/users.service';
import { DbTransactionService } from '../common/services/db-transaction';
import { CloudinaryService } from '../cloudinary/cloudinary.service';
import { UpdateShopDto } from './dto/update-shop.dto';
import { KulImage } from '../images/entities/kul-image.entity';
import { PhoneNumber } from '../phone-numbers/entities/phone-number.entity';
import { User } from '../users/entities/user.entity';
import {
  FindNearShopsQueryDto,
  FindShopsQueryDto,
} from './dto/find-shops-query.dto';
import { getPaginationResult } from '../common/utils/pagination.util';
import { ActiveUserData } from 'src/iam/interfaces/active-user-data.interface';
import { CategoriesService } from '../categories/categories.service';
import { AddShopImagesDto } from './dto/add-shop-images.dto';
import { ImagesService } from '../images/images.service';
import { CloudinaryResponse } from '../cloudinary/interfaces/cloudinary-response';
import { ImageOwnerType } from '../images/enums';

@Injectable()
export class ShopsService {
  private readonly logger = new Logger(ShopsService.name);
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
          newShop.user = user;
          return await queryRunner.manager.save(newShop);
        },
      );
    } catch (err) {
      this.logger.error(err);
      throw new InternalServerErrorException('Failed to create shop');
    }
  }

  async findNearbyShops(params: FindNearShopsQueryDto = {}): Promise<Shop[]> {
    const { lat, lng, maxDistance } = params;

    const defaultLat = 12.37287323;
    const defaultLng = 0.237848734;
    const defaultMaxDistance = 10000;

    const finalLat = lat || defaultLat;
    const finalLng = lng || defaultLng;
    const finalMaxDistance = maxDistance || defaultMaxDistance;

    const nearbyShops = await this.shopRepository
      .createQueryBuilder('shop')
      .innerJoin('shop.location', 'geolocation')
      .where(
        `ST_DWithin(geolocation.coordinates, ST_GeogFromText(:point), :distance)`,
        {
          point: `POINT(${finalLng} ${finalLat})`,
          distance: finalMaxDistance,
        },
      )
      .getMany();

    return nearbyShops;
  }

  async findAll(
    params: FindShopsQueryDto = {},
  ): Promise<FindManyResponse<Shop>> {
    const { offset = 0, limit = 10 } = params;

    const [data, total] = await getPaginationResult<Shop>({
      repo: this.shopRepository,
      params,
      queryFields: ['id', 'name', 'description', 'bio'],
      customQuery: (query) => {
        if (params.categoriesIds?.length) {
          query
            .innerJoin('query.categories', 'category')
            .where('category.id IN (:...categoryIds)', {
              categoryIds: params.categoriesIds,
            })
            .distinct(true);
        }
      },
    });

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

  async update(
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
      const categories =
        await this.categoriesService.findAllByIds(categoriesIds);
      if (categories.length !== categoriesIds.length) {
        throw new BadRequestException('Some categories were not found');
      }
      updatedShop.categories = categories;
    }

    return this.shopRepository.save(updatedShop);
  }

  async updateAsShopOwner(
    dto: UpdateShopDto,
    user: ActiveUserData,
  ): Promise<Shop> {
    const shop = await this.findOneByUserId(user.sub);
    if (!shop) throw new NotFoundException();

    return this.update(shop.id, dto);
  }

  async remove(id: string): Promise<void> {
    const shop = await this.shopRepository.findOne({
      where: { id },
      relations: {
        user: {
          shopRequest: true,
        },
        phoneNumbers: true,
        images: true,
      },
      withDeleted: true,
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

      if (user.shopRequest) {
        await runner.manager.remove(user.shopRequest);
      }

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

  async addImagesAsShopOwner(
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
      this.logger.error(error);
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

  async addFavoriteShop(
    activeUser: ActiveUserData,
    shopId: string,
  ): Promise<void> {
    await this.dbTransactionService.runInTransaction(async (runner) => {
      const user = await this.usersService.findOneById(activeUser.sub, {
        relations: ['favoriteShops'],
      });

      if (!user) {
        throw new UnauthorizedException('User not found');
      }

      const shop = await this.shopRepository.findOne({
        where: { id: shopId },
      });

      if (!shop) {
        throw new BadRequestException('Invalid shop ID');
      }

      if (!user.favoriteShops) {
        user.favoriteShops = [];
      }

      const isShopAlreadyAdded = user.favoriteShops.some(
        (s) => s.id === shop.id,
      );

      if (isShopAlreadyAdded) {
        throw new BadRequestException('Shop is already added to favorites');
      }

      user.favoriteShops.push(shop);

      await runner.manager.save(User, user);
    });
  }

  async getFavoriteShops(activeUser: ActiveUserData): Promise<Shop[]> {
    const user = await this.usersService.findOneById(activeUser.sub, {
      relations: {
        favoriteShops: true,
      },
      select: ['favoriteShops'],
    });

    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    return user.favoriteShops ?? [];
  }

  async removeFavoriteShop(
    activeUser: ActiveUserData,
    shopId: string,
  ): Promise<void> {
    await this.dbTransactionService.runInTransaction(async (runner) => {
      const user = await this.usersService.findOneById(activeUser.sub, {
        relations: ['favoriteShops'],
      });

      if (!user) {
        throw new UnauthorizedException('User not found');
      }

      const notInListError = 'Shop not found in favorites';
      if (!user.favoriteShops) {
        throw new BadRequestException(notInListError);
      }

      // Find the index of the shop in favoriteShops array
      const shopIndex = user.favoriteShops.findIndex(
        (shop) => shop.id === shopId,
      );

      if (shopIndex === -1) {
        throw new NotFoundException(notInListError);
      }

      user.favoriteShops.splice(shopIndex, 1);

      await runner.manager.save(User, user);
    });
  }
}
