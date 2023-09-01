import {
  BadRequestException,
  ConflictException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { CreateShopDto } from './dto/create-shop.dto';
import { Shop } from './entities/shop.entity';
import { FindOneOptions, Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { UserRole } from '../users/enums';
import { UsersService } from '../users/users.service';
import { DbTransactionService } from '../common/services/db-transaction';
import { CloudinaryService } from '../cloudinary/cloudinary.service';
import { KulImage } from '../images/entities/kul-image.entity';
import { PhoneNumber } from '../phone-numbers/entities/phone-number.entity';
import { User } from '../users/entities/user.entity';
import { OpeningHour } from '../opening-hours/entities/opening-hour.entity';
import { FindShopsQueryDto } from './dto/find-shops-query.dto';
import { getPaginationOptions } from '../common/utils/pagination.util';
import { CategoriesService } from '../categories/categories.service';
import { KulGeolocation } from 'src/geolocation/entities/kul-geolocation.entity';

@Injectable()
export class ShopsService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(Shop)
    private readonly shopRepository: Repository<Shop>,
    @InjectRepository(KulImage)
    private readonly imageRepository: Repository<KulImage>,
    @InjectRepository(KulGeolocation)
    private readonly kulGeolocationRepository: Repository<KulGeolocation>,
    @InjectRepository(OpeningHour)
    private readonly openingHourRepository: Repository<OpeningHour>,
    @InjectRepository(PhoneNumber)
    private readonly phoneNumberRepository: Repository<PhoneNumber>,
    private readonly usersService: UsersService,
    private readonly dbTransactionService: DbTransactionService,
    private readonly cloudinaryService: CloudinaryService,
    private readonly categoriesService: CategoriesService,
  ) {}

  async create(createShopDto: CreateShopDto) {
    const {
      userId,
      phone_number,
      country,
      post_code,
      categoriesIds,
      lat,
      lng,
      home_number,
      post_code_country,
      state,
      street,
      ...shopData
    } = createShopDto;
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

          // Create a new Geolocation entity
          if (lat && lng) {
            const geolocation = new KulGeolocation();
            geolocation.home_number = home_number;
            geolocation.country = country;
            geolocation.post_code_country = post_code_country;
            geolocation.state = state;
            geolocation.street = street;
            geolocation.lat = lat;
            geolocation.lng = lng;

            newShop.location = await queryRunner.manager.save(geolocation);
          }

          // Create a new PhoneNumber entity and associate it with the shop
          const phoneNumber = new PhoneNumber();
          phoneNumber.phone_number = phone_number;
          phoneNumber.post_code = post_code;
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
}
