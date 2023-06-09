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
    imageFiles: Express.Multer.File[],
  ) {
    const { userId, ...shopData } = createShopDto;

    try {
      const result = await this.dbTransactionService.runInTransaction(
        async (queryRunner) => {
          const user = await this.usersService.findOneById(userId);

          if (!user) {
            throw new NotFoundException('User not found');
          }

          if (user.role === UserRole.SHOP) {
            throw new ConflictException('User is already a shop');
          }

          user.role = UserRole.SHOP;
          await queryRunner.manager.save(user);

          const newShop = new Shop();
          Object.assign(newShop, shopData);
          newShop.user = user;

          const savedShop = await queryRunner.manager.save(newShop);

          if (imageFiles && imageFiles.length > 0) {
            const imagePromises = imageFiles.map(async (imageFile) => {
              const image = new Image();
              let uploadedImage;
              try {
                uploadedImage = await this.cloudinaryService.uploadFile(
                  imageFile,
                  {
                    width: 500,
                    height: 300,
                  },
                );
              } catch (err) {
                console.error(err);
                throw new InternalServerErrorException(
                  'Failed to upload image',
                );
              }
              image.url = uploadedImage.url;
              image.shop = savedShop;
              return queryRunner.manager.save(image);
            });

            await Promise.all(imagePromises);
          }

          return savedShop;
        },
      );

      return result;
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
    const shop = await this.findOneById(id);
    if (!shop) throw new NotFoundException();
    await this.shopRepository.remove(shop);
    return;
  }
}
