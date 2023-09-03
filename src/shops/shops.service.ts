import {
  BadRequestException,
  ConflictException,
  Injectable,
  InternalServerErrorException,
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
import { FindShopsQueryDto } from './dto/find-shops-query.dto';
import { getPaginationOptions } from '../common/utils/pagination.util';
import { ImageOwnerType } from 'src/images/enums';
import { ActiveUserData } from 'src/iam/interfaces/active-user-data.interface';
import { CategoriesService } from '../categories/categories.service';
import { OpeningHour } from 'src/opening-hours/entities/opening-hour.entity';

@Injectable()
export class ShopsService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(Shop)
    private readonly shopRepository: Repository<Shop>,
    @InjectRepository(KulImage)
    private readonly imageRepository: Repository<KulImage>,
    @InjectRepository(PhoneNumber)
    private readonly phoneNumberRepository: Repository<PhoneNumber>,
    @InjectRepository(OpeningHour)
    private readonly openingHourRepository: Repository<OpeningHour>,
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

  async findAll(
    params: FindShopsQueryDto = {},
  ): Promise<FindManyResponse<Shop>> {
    const { offset = 0, limit = 10 } = params;

    const options = getPaginationOptions<Shop>(params);

    options.skip = offset || 0;
    options.take = limit || 10;

    const [data, total] = await this.shopRepository.findAndCount(options);

    return { data, total, offset, limit };
  }

  async findOneById(
    id: string,
    options: FindOneOptions<Shop> = {},
  ): Promise<Shop> {
    const shop = await this.shopRepository.findOne({
      where: { id },
      relations: [
        'images',
        'phoneNumbers',
        'openingHours',
        'bundles',
        'location',
      ],
      ...options,
    });
    if (!shop) {
      throw new NotFoundException('Shop not found');
    }
    return shop;
  }

  async findOneByUserId(
    userId: string,
    options: FindOneOptions<Shop> = {},
  ): Promise<Shop> {
    const shop = await this.shopRepository.findOne({
      where: { user: { id: userId } },
      ...options,
    });
    if (!shop) {
      throw new NotFoundException('Shop not found');
    }
    return shop;
  }

  async updateShopByIdAsAdmin(
    id: string,
    { images, coverId, ...updateShopDto }: UpdateShopDto,
  ): Promise<Shop> {
    const shop = await this.shopRepository.findOne({
      where: { id },
      relations: ['images'],
    });

    if (!Object.values(updateShopDto).length && !images && !coverId) {
      throw new BadRequestException('No data provided');
    }

    if (!shop) {
      throw new BadRequestException('Owner Shop not found');
    }

    // Check if coverId is provided and it's a valid number
    if (typeof coverId === 'number') {
      const cover = await this.imageRepository.findOne({
        where: { id: coverId, ownerType: ImageOwnerType.SHOP }, // Check if the image belongs to the shop
      });
      if (!cover) {
        throw new BadRequestException('Cover image not found');
      }
      shop.coverId = cover.id; // Set the coverId in the shop entity
    }

    const uploadedImages: KulImage[] = [];

    if (images && images.length > 5) {
      throw new BadRequestException('Maximum 5 images are allowed per shop');
    }

    // Handle images upload
    if (images && images.length > 0) {
      if (shop.images && shop.images.length > 0) {
        const oldImages = shop.images;
        shop.images = [];
        await this.shopRepository.save(shop);
        await this.imageRepository.remove(oldImages);
      }

      for (const image of images) {
        const uploadedImage = await this.cloudinaryService.uploadFile(image);
        const img = KulImage.create({
          url: uploadedImage.url,
          ownerType: ImageOwnerType.SHOP,
          publicId: uploadedImage.public_id,
        });

        uploadedImages.push(img);
      }

      shop.images = uploadedImages;
    }

    // Update the remaining fields in the shop entity based on the provided DTO
    if (Object.values(updateShopDto).length > 0) {
      Object.assign(shop, updateShopDto);
    }

    return this.shopRepository.save(shop);
  }

  async updateShopById(
    id: string,
    updateShopDto: UpdateShopDto,
    user: ActiveUserData,
  ): Promise<Shop> {
    const shop = await this.findOneById(id, { relations: ['user'] });
    const shopOwner = await this.usersService.findOneById(user.sub, {
      relations: ['shop'],
    });

    if (!shopOwner || shop.id !== shopOwner.shop?.id) {
      throw new UnauthorizedException('Unauthorized');
    }

    return this.updateShopByIdAsAdmin(id, updateShopDto);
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
      user.shop = null;

      await userRepository.save(user);
      await shopRepository.remove(shop);

      const phoneNumbers = shop.phoneNumbers;
      await phoneNumberRepository.remove(phoneNumbers);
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
