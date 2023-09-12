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
import { PhoneNumber } from '../phone-numbers/entities/phone-number.entity';
import { User } from '../users/entities/user.entity';
import { FindShopsQueryDto } from './dto/find-shops-query.dto';
import { getPaginationOptions } from '../common/utils/pagination.util';
import { CategoriesService } from '../categories/categories.service';
import { PopularityService } from 'src/popularity/popularity.service';
// import { GetShopPopularityDto } from 'src/popularity/dto/get-shop-popularity.dto';

@Injectable()
export class ShopsService {
  constructor(
    @InjectRepository(Shop)
    private readonly shopRepository: Repository<Shop>,
    private readonly usersService: UsersService,
    private readonly popularityService: PopularityService,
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

  async findShopById(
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
    // await this.shopPopularityService.increaseShopPopularity(id);
    if (shop) {
      await this.popularityService.increaseTotalViews(shop, {
        viewsTotal: 1,
        viewsWeekly: 1,
      });
    }
    return shop;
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
