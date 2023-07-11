import {
  BadRequestException,
  ConflictException,
  Injectable,
  InternalServerErrorException,
  NotAcceptableException,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { CreateShopDto } from './dto/create-shop.dto';
import { Shop } from './entities/shop.entity';
import { FindOneOptions, Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { UserRole } from 'src/users/enums';
import { UsersService } from 'src/users/users.service';
import { DbTransactionService } from '../common/services/db-transaction';
import { CloudinaryService } from '../cloudinary/cloudinary.service';
import { Image } from '../images/entities/image.entity';
import { UpdateShopDto } from './dto/update-shop.dto';
import { User } from 'src/users/entities/user.entity';
import { FindShopsQueryDto } from './dto/find-shops-query.dto';
import { getPaginationOptions } from '../common/utils/pagination.util';
import { CloudinaryResponse } from 'src/cloudinary/interfaces/cloudinary-response';
import { ImageOwnerType } from 'src/images/enums';
import { ActiveUserData } from 'src/iam/interfaces/active-user-data.interface';

@Injectable()
export class ShopsService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(Shop)
    private readonly shopRepository: Repository<Shop>,
    @InjectRepository(Image)
    private readonly imageRepository: Repository<Image>,
    private readonly usersService: UsersService,
    private readonly dbTransactionService: DbTransactionService,
    private readonly cloudinaryService: CloudinaryService,
  ) {}

  async create(createShopDto: CreateShopDto) {
    const { userId, ...shopData } = createShopDto;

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
    const options = getPaginationOptions<Shop>(params);
    options.relations = ['images'];
    const [data, total] = await this.shopRepository.findAndCount(options);
    return { data, total };
  }

  async findOneById(
    id: string,
    options: FindOneOptions<Shop> = {},
  ): Promise<Shop> {
    const shop = await this.shopRepository.findOne({
      where: { id },
      relations: ['images'],
      ...options,
    });
    if (!shop) {
      throw new NotFoundException('Shop not found');
    }
    return shop;
  }

  async updateShopById(
    id: string,
    { cover, images, services, ...updateShopDto }: UpdateShopDto,
  ): Promise<Shop> {
    const shop = await this.shopRepository.findOne({
      where: { id },
      relations: ['services', 'images', 'cover'],
    });

    if (!Object.values(updateShopDto).length && !cover && !services) {
      throw new BadRequestException('No data provided');
    }

    if (!shop) throw new BadRequestException('Owner Shop not found');

    let uploadedImage: CloudinaryResponse;

    return await this.dbTransactionService
      .runInTransaction(async (queryRunner) => {
        const updatedShop = this.shopRepository.merge(shop, updateShopDto);
        if (cover) {
          if (shop.cover) {
            const oldCover = shop.cover;
            shop.cover = null;
            await queryRunner.manager.save(shop);
            await queryRunner.manager.getRepository(Image).remove(oldCover);
          }
          uploadedImage = await this.cloudinaryService.uploadFile(cover);
          updatedShop.cover = Image.create({
            url: uploadedImage.url,
            ownerType: ImageOwnerType.SHOP,
            publicId: uploadedImage.public_id,
          });
        }

        if (images) {
          if (shop.images) {
            const oldImages = shop.images;
            shop.images = null;
            await queryRunner.manager.save(shop);
            await queryRunner.manager.getRepository(Image).remove(oldImages);
          }
          uploadedImage = await this.cloudinaryService.uploadFile(images);
          updatedShop.cover = Image.create({
            url: uploadedImage.url,
            ownerType: ImageOwnerType.SHOP,
            publicId: uploadedImage.public_id,
          });
        }

        return queryRunner.manager.save(updatedShop);
      })
      .catch(async (err) => {
        if (uploadedImage?.publicId) {
          await this.cloudinaryService.deleteFile(uploadedImage.publicId);
        }
        throw err;
      });
  }

  async updateShopByIdAndOwner(
    id: string,
    updateShopDto: UpdateShopDto,
    user: ActiveUserData,
  ): Promise<Shop> {
    const shop = await this.findOneById(id, { relations: ['user'] });
    const shopOwner = await this.usersService.findOneById(user.sub, {
      relations: ['shop'],
    });
    if (shop.id !== shopOwner.shop?.id)
      throw new UnauthorizedException('Unauthorized');

    return this.updateShopById(id, updateShopDto);
  }

  //   async update(
  //     id: string,
  //     updateShopDto: UpdateShopDto,
  //     userId: string,
  //     userRole: UserRole,
  //   ): Promise<Shop> {
  //     const shop = await this.shopRepository.findOne({
  //       where: { id },
  //       relations: ['user'],
  //     });
  //     if (!shop) {
  //       throw new BadRequestException('Shop is not found');
  //     }

  //     const isShopOwner = shop.user!.id === userId || userRole === UserRole.ADMIN;

  //     if (!isShopOwner) {
  //       throw new NotAcceptableException('Unauthorized to update shop');
  //     }

  //     const updatedShop = this.shopRepository.merge(shop, updateShopDto);
  //     return await this.shopRepository.save(updatedShop);
  //   }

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
      if (!user) throw new NotFoundException();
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
