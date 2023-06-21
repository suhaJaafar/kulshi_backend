import {
  ConflictException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { CreateServiceDto } from './dto/create-service.dto';
import { UpdateServiceDto } from './dto/update-service.dto';
import { DbTransactionService } from 'src/common/services/db-transaction';
import { CloudinaryService } from 'src/cloudinary/cloudinary.service';
import { InjectRepository } from '@nestjs/typeorm';
import { Service } from './entities/service.entity';
import {
  Connection,
  FindManyOptions,
  FindOneOptions,
  Repository,
} from 'typeorm';
import { ImageOwnerType } from 'src/images/enums';
import { Unit } from 'src/units/entities/unit.entity';
import { Image } from '../images/entities/image.entity';
import { Express } from 'express';
import { Shop } from 'src/shops/entities/shop.entity';
import { ActiveUser } from 'src/iam/decorators/active-user.decorator';
import { ActiveUserData } from 'src/iam/interfaces/active-user-data.interface';
import { CloudinaryResponse } from 'src/cloudinary/interfaces/cloudinary-response';

export interface FindAllOptions {
  available?: boolean;
}
@Injectable()
export class ServicesService {
  constructor(
    @InjectRepository(Service)
    private readonly serviceRepository: Repository<Service>,
    @InjectRepository(Unit)
    private readonly unitRepository: Repository<Unit>,
    @InjectRepository(Shop)
    private readonly shopRepository: Repository<Shop>,
    private readonly cloudinaryService: CloudinaryService,
    private readonly dbTransactionService: DbTransactionService,
    private connection: Connection,
  ) {}

  async create(
    createServiceDto: CreateServiceDto,
    user: ActiveUserData,
  ): Promise<Service> {
    const { cover: coverImage, ...rest } = createServiceDto;

    let uploadedCoverImage: CloudinaryResponse | undefined;

    try {
      return await this.dbTransactionService.runInTransaction(
        async (queryRunner) => {
          // Create service
          const newService = this.serviceRepository.create(rest);

          // Upload cover image to Cloudinary
          uploadedCoverImage = await this.cloudinaryService.uploadFile(
            coverImage,
          );

          // Create cover image entity
          const cover = new Image();
          cover.url = uploadedCoverImage.url;
          cover.publicId = uploadedCoverImage.public_id;
          cover.ownerType = ImageOwnerType.SERVICE;
          // Assign cover image to service
          newService.cover = cover;

          // Get unit
          const unit = await this.unitRepository.findOne({
            where: { id: createServiceDto.unitId },
            relations: ['services'],
          });
          if (!unit) {
            throw new NotFoundException('Unit not found');
          }
          newService.unit = unit;

          // Get shop
          const shopId = user.sub;
          const shop = await this.shopRepository.findOne({
            where: { id: shopId },
          });
          if (!shop) {
            throw new NotFoundException('Shop not found');
          }
          newService.shop = shop;

          // Save everything
          return await queryRunner.manager.save(newService);
        },
      );
    } catch (err) {
      if (uploadedCoverImage) {
        // Delete uploaded cover image from Cloudinary
        await this.cloudinaryService.deleteFile(uploadedCoverImage.public_id);
      }
      const pgUniqueViolationCode = '23505';
      if (err.code === pgUniqueViolationCode) {
        throw new ConflictException();
      }
      throw new InternalServerErrorException();
    }
  }

  async findAll({ available }: FindAllOptions = {}): Promise<Service[]> {
    const findOptions: FindManyOptions<Service> = {
      relations: ['cover', 'unit'],
      where: { available },
    };
    if (available !== undefined) {
      return this.serviceRepository.find({
        ...findOptions,
        where: { available },
      });
    }

    return this.serviceRepository.find(findOptions);
  }

  async findOneById(id: number): Promise<Service> {
    const Option: FindOneOptions<Service> = {
      where: { id },
      relations: ['cover', 'unit'],
    };

    const service = await this.serviceRepository.findOne(Option);

    if (!service) {
      throw new NotFoundException('Service not found');
    }

    return service;
  }

  async UpdateService(
    id: number,
    { cover, ...updateServiceDto }: UpdateServiceDto,
  ): Promise<Service> {
    const service = await this.findOneById(id);
    if (!service) {
      throw new NotFoundException('Service not found');
    }

    let oldCover: Image;
    let uploadedImage: CloudinaryResponse;
    return await this.dbTransactionService
      .runInTransaction(async (queryRunner) => {
        const updatedService = this.serviceRepository.merge(
          service,
          updateServiceDto,
        );

        if (cover) {
          uploadedImage = await this.cloudinaryService.uploadFile(cover);
          const newCover = new Image();
          newCover.url = uploadedImage.url;
          newCover.ownerType = ImageOwnerType.SERVICE;
          newCover.publicId = uploadedImage.public_id;
          oldCover = service.cover;
          updatedService.cover = newCover;
        }
        return queryRunner.manager.save(updatedService);
      })
      .then(async (service) => {
        if (oldCover?.publicId) {
          await this.cloudinaryService.deleteFile(oldCover.publicId);
        }
        return service;
      })
      .catch(async (err) => {
        /** Operation failed. Delete newly uploaded cover image from Cloudinary */
        if (uploadedImage?.publicId) {
          await this.cloudinaryService.deleteFile(uploadedImage.publicId);
        }
        return err;
      });
  }

  //   async removeById(id: number): Promise<void> {
  //     await this.connection.transaction(async (manager) => {
  //       const serviceRepository: Repository<Service> =
  //         manager.getRepository(Service);
  //       const imageRepository: Repository<Image> = manager.getRepository(Image);

  //       const service = await serviceRepository.find({
  //         where: { id },
  //         relations: ['cover'],
  //       });

  //       if (service.length === 0) {
  //         throw new NotFoundException('Service not found');
  //       }

  //       const image = service[0].cover;
  //       const cloudinaryPublicId = image?.publicId;
  //       await serviceRepository.remove(service[0]);

  //       if (image) {
  //         await imageRepository.remove(image);
  //         if (cloudinaryPublicId) {
  //           await this.cloudinaryService.deleteFile(cloudinaryPublicId);
  //         }
  //       }
  //     });
  //   }

  async removeById(id: number): Promise<void> {
    const service = await this.findOneById(id);
    if (!service) {
      throw new NotFoundException('Service not found');
    }

    const image = service.cover;
    const cloudinaryPublicId = image?.publicId;
    await this.serviceRepository.remove(service);

    if (image) {
      const imageRepository = this.connection.getRepository(Image);
      await imageRepository.remove(image);

      if (cloudinaryPublicId) {
        await this.cloudinaryService.deleteFile(cloudinaryPublicId);
      }
    }

    return;
  }
}
