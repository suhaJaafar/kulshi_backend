import {
  ConflictException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { CreateShopDto } from './dto/create-shop.dto';
import { Shop } from './entities/shop.entity';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { UserRole } from 'src/users/enums';
import { UsersService } from 'src/users/users.service';
import { DbTransactionService } from '../common/services/db-transaction';
import { CloudinaryService } from '../cloudinary/cloudinary.service';
import { Image } from '../images/entities/image.entity';
import { PhoneNumber } from 'src/phone-numbers/entities/phone-number.entity';

@Injectable()
export class ShopsService {
  constructor(
    @InjectRepository(Shop)
    private readonly shopRepository: Repository<Shop>,
    @InjectRepository(Image)
    private readonly imageRepository: Repository<Image>,
    @InjectRepository(PhoneNumber)
    private readonly phoneNumberRepository: Repository<PhoneNumber>,
    private readonly usersService: UsersService,
    private readonly dbTransactionService: DbTransactionService,
    private readonly cloudinaryService: CloudinaryService,
  ) {}

  //   async create(createShopDto: CreateShopDto) {
  //     const { userId, phone_number, post_code, ...shopData } = createShopDto;
  //     const user = await this.usersService.findOneById(userId);

  //     if (!user) {
  //       throw new NotFoundException('User not found');
  //     }

  //     if (user.roles.includes(UserRole.SHOP)) {
  //       throw new ConflictException('User is already a shop');
  //     }

  //     try {
  //       return await this.dbTransactionService.runInTransaction(
  //         async (queryRunner) => {
  //           user.roles.push(UserRole.SHOP);
  //           await queryRunner.manager.save(user);

  //           const newShop = this.shopRepository.create({
  //             ...shopData,
  //           });
  //           newShop.user = user;

  //           return await queryRunner.manager.save(newShop);
  //         },
  //       );
  //     } catch (err) {
  //       console.error(err);
  //       throw new InternalServerErrorException('Failed to create shop');
  //     }
  //   }

  async create(createShopDto: CreateShopDto) {
    const { userId, phone_number, post_code, ...shopData } = createShopDto;
    const user = await this.usersService.findOneById(userId);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (user.roles.includes(UserRole.SHOP)) {
      throw new ConflictException('User is already a shop');
    }

    try {
      return await this.dbTransactionService.runInTransaction(
        async (queryRunner) => {
          user.roles.push(UserRole.SHOP);
          await queryRunner.manager.save(user);

          const newShop = this.shopRepository.create({
            ...shopData,
          });

          // Create a new PhoneNumber entity and associate it with the shop
          const phoneNumber = new PhoneNumber();
          phoneNumber.phone_number = phone_number;
          phoneNumber.post_code = post_code;
          newShop.phoneNumbers = [phoneNumber];

          newShop.user = user;

          return await queryRunner.manager.save(newShop);
        },
      );
    } catch (err) {
      console.error(err);
      throw new InternalServerErrorException('Failed to create shop');
    }
  }

  async findAll(): Promise<Shop[]> {
    return this.shopRepository.find({ relations: ['images'] });
  }

  async findOneById(id: string): Promise<Shop> {
    const shop = await this.shopRepository.findOne({
      where: { id },
      relations: ['images'],
    });
    if (!shop) {
      throw new NotFoundException('Shop not found');
    }
    return shop;
  }

  async removeById(id: string): Promise<void> {
    const shop = await this.shopRepository.findOne({
      where: { id },
      relations: ['user'],
    });
    if (!shop?.user) throw new NotFoundException();

    // Deleting images
    const publicIds = shop.images?.map((image) => image.publicId) || [];

    await this.dbTransactionService.runInTransaction(async (runner) => {
      const user = shop.user;
      user.roles = user.roles.filter((role) => role !== UserRole.SHOP);
      user.shop = null;
      await runner.manager.save(user);
      await runner.manager.remove(shop);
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
