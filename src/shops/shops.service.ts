import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateShopDto } from './dto/create-shop.dto';
import { UpdateShopDto } from './dto/update-shop.dto';
import { Shop } from './entities/shop.entity';
import { FindOneOptions, Repository, getRepository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from 'src/users/entities/user.entity';
import { UserRole } from 'src/users/enums';
import { UsersService } from 'src/users/users.service';
import { DbTransactionService } from '../common/services/db-transaction/db-transaction.service';
import { CloudinaryService } from '../cloudinary/cloudinary.service';
import { Image } from '../images/entities/image.entity';

@Injectable()
export class ShopsService {
  constructor(
    @InjectRepository(Shop)
    private readonly shopRepository: Repository<Shop>,
    private readonly usersService: UsersService,
    private readonly dbTransactionService: DbTransactionService,
    private readonly cloudinaryService: CloudinaryService,
  ) {}

  async create(
    createShopDto: CreateShopDto,
    urls: string[],
    imageFiles: Express.Multer.File[],
  ) {
    const { userId, ...shopData } = createShopDto;

    const user = await this.usersService.findOneById(userId);

    if (user) {
      if (user.role === UserRole.SHOP) {
        throw new ConflictException('User is already a shop');
      }

      user.role = UserRole.SHOP;
      await this.usersService.update(userId, user);

      const result = await this.dbTransactionService.runInTransaction(
        async (queryRunner) => {
          const shop = this.shopRepository.create({
            ...shopData,
            user,
          });

          if (urls && urls.length > 0) {
            const imagePromises = urls.map(async (url, index) => {
              const imageFile = imageFiles[index];
              const image = new Image();
              image.url = url;
              image.shop = shop;
              await this.cloudinaryService.uploadFile(imageFile);
              return queryRunner.manager.save(image);
            });

            shop.images = await Promise.all(imagePromises);
          }

          return this.shopRepository.save(shop);
        },
      );

      return result;
    } else {
      throw new NotFoundException('User not found');
    }
  }

  async findAll(): Promise<Shop[]> {
    return this.shopRepository.find({ relations: ['images'] });
  }

  async findOneById(id: number): Promise<Shop> {
    const shop = await this.shopRepository.findOne(id, {
      relations: ['images'],
    });
    if (!shop) {
      throw new NotFoundException('Shop not found');
    }
    return shop;
  }

  async removeById(id: number): Promise<void> {
    const shop = await this.findOneById(id);
    if (!shop) throw new NotFoundException();
    await this.shopRepository.remove(shop);
    return;
  }
}
