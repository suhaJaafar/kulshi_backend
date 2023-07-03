import {
  ConflictException,
  Injectable,
  InternalServerErrorException,
  NotAcceptableException,
  NotFoundException,
} from '@nestjs/common';
import { CreateServiceDto } from './dto/create-service.dto';
import { UpdateServiceDto } from './dto/update-service.dto';
import { DbTransactionService } from 'src/common/services/db-transaction';
import { CloudinaryService } from 'src/cloudinary/cloudinary.service';
import { InjectRepository } from '@nestjs/typeorm';
import { Service } from './entities/service.entity';
import { FindManyOptions, FindOneOptions, Repository } from 'typeorm';
import { ImageOwnerType } from 'src/images/enums';
import { Unit } from 'src/units/entities/unit.entity';
import { Image } from '../images/entities/image.entity';
import { ActiveUserData } from 'src/iam/interfaces/active-user-data.interface';
import { CloudinaryResponse } from 'src/cloudinary/interfaces/cloudinary-response';
import { User } from 'src/users/entities/user.entity';
import { Shop } from 'src/shops/entities/shop.entity';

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
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(Shop)
    private readonly shopRepository: Repository<Shop>,
    @InjectRepository(Image)
    private readonly imageRepository: Repository<Image>,
    private readonly cloudinaryService: CloudinaryService,
    private readonly dbTransactionService: DbTransactionService,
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

          // Get unit
          const unit = await this.unitRepository.findOne({
            where: { id: createServiceDto.unitId },
          });
          if (!unit) {
            throw new NotFoundException('Unit not found');
          }
          newService.unit = unit;

          // Get shop
          const userId = user.sub;
          const shopOwner = await this.userRepository.findOne({
            where: { id: userId },
            relations: ['shop'],
          });

          if (!shopOwner || !shopOwner.shop) {
            throw new NotFoundException('Shop not found');
          }
          newService.shop = shopOwner.shop;

          // Upload cover image to Cloudinary
          if (coverImage) {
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
          }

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
    userId: string,
    { cover, ...updateServiceDto }: UpdateServiceDto,
  ): Promise<Service> {
    const service = await this.findOneById(id);
    if (!service) {
      throw new NotFoundException('Service not found');
    }
    const ownerService = await this.serviceRepository.findOne({
      where: { id },
      relations: ['shop'],
    });

    if (!ownerService) {
      throw new NotFoundException('Owner Service not found');
    }

    const shopOwner = await this.shopRepository.findOne({
      where: { id: ownerService.shop.id },
      relations: ['user'],
    });

    if (!shopOwner || shopOwner.user.id !== userId) {
      throw new NotAcceptableException('Unauthorized to update Service');
    }

    let oldCover: Image | null;
    let uploadedImage: CloudinaryResponse;

    return await this.dbTransactionService
      .runInTransaction(async (queryRunner) => {
        const updatedService = this.serviceRepository.merge(
          service,
          updateServiceDto,
        );

        if (cover) {
          if (service.cover) {
            oldCover = service.cover;
            if (oldCover.publicId) {
              await this.cloudinaryService.deleteFile(oldCover.publicId);
            }
          }

          uploadedImage = await this.cloudinaryService.uploadFile(cover);
          const newCover = new Image();
          newCover.url = uploadedImage.url;
          newCover.ownerType = ImageOwnerType.SERVICE;
          newCover.publicId = uploadedImage.public_id;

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
        if (uploadedImage?.publicId) {
          await this.cloudinaryService.deleteFile(uploadedImage.publicId);
        }
        return err;
      });
  }

  async removeById(id: number, userId: string): Promise<void> {
    const service = await this.findOneById(id);
    if (!service) {
      throw new NotFoundException('Service not found');
    }

    const ownerService = await this.serviceRepository.findOne({
      where: { id },
      relations: ['shop'],
    });

    if (!ownerService) {
      throw new NotFoundException('Owner Service hour not found');
    }

    const shopOwner = await this.shopRepository.findOne({
      where: { id: ownerService.shop.id },
      relations: ['user'],
    });

    if (!shopOwner || shopOwner.user.id !== userId) {
      throw new NotAcceptableException('Unauthorized to update service');
    }

    const image = service.cover;
    const cloudinaryPublicId = image?.publicId;

    await this.dbTransactionService.runInTransaction(async (runner) => {
      const serviceRepository = runner.manager.getRepository(Service);
      const imageRepository = runner.manager.getRepository(Image);

      await serviceRepository.remove(service);

      if (image) {
        await imageRepository.remove(image);

        if (cloudinaryPublicId) {
          await this.cloudinaryService.deleteFile(cloudinaryPublicId);
        }
      }
    });

    return;
  }
}
