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
  DeepPartial,
  FindManyOptions,
  FindOneOptions,
  Repository,
} from 'typeorm';
import { ImageOwnerType } from 'src/images/enums';
import { Unit } from 'src/units/entities/unit.entity';
import { Image } from '../images/entities/image.entity';
import { Express } from 'express';
import { ServiceStatus } from './enums';

export interface FindAllOptions {
  AVAILABLE: boolean;
}
@Injectable()
export class ServicesService {
  constructor(
    @InjectRepository(Service)
    private readonly serviceRepository: Repository<Service>,
    @InjectRepository(Unit)
    private readonly unitRepository: Repository<Unit>,
    private readonly cloudinaryService: CloudinaryService,
    private readonly dbTransactionService: DbTransactionService,
    private connection: Connection,
  ) {}

  async create(
    createServiceDto: CreateServiceDto,
    coverImage: Express.Multer.File,
  ): Promise<Service> {
    const { unitId, ...rest } = createServiceDto;
    let coverImageUrl: string;

    try {
      const uploadedCoverImage = await this.cloudinaryService.uploadFile(
        coverImage,
      );
      coverImageUrl = uploadedCoverImage.url;
    } catch (err) {
      console.error(err);
      throw new InternalServerErrorException('Failed to upload cover image');
    }

    const unit = await this.unitRepository.findOne({
      where: { id: unitId },
      relations: ['services'],
    });

    if (!unit) {
      throw new NotFoundException('Unit not found');
    }

    const newService = new Service();
    newService.name = rest.name;
    newService.summay = rest.summay;
    newService.description = rest.description;
    newService.cost = +rest.cost;
    newService.serviceStatus = rest.serviceStatus;
    newService.unit = unit;

    const coverImageEntity = new Image();
    coverImageEntity.url = coverImageUrl;
    coverImageEntity.ownerType = ImageOwnerType.SERVICE;
    newService.cover = coverImageEntity;

    const savedService = await this.dbTransactionService.runInTransaction(
      async (queryRunner) => {
        try {
          return await queryRunner.manager.save(newService);
        } catch (err) {
          const pgUniqueViolationCode = '23505';
          if (err.code === pgUniqueViolationCode) {
            throw new ConflictException();
          }
          throw new InternalServerErrorException();
        }
      },
    );

    return savedService;
  }

  async findAll({ AVAILABLE = true }: FindAllOptions): Promise<Service[]> {
    const findOptions: FindManyOptions<Service> = {
      relations: ['cover', 'unit'],
      where: AVAILABLE ? { serviceStatus: ServiceStatus.AVAILABLE } : {},
    };
    return this.serviceRepository.find(findOptions);
  }

  async findOneById(id: number): Promise<Service> {
    const options: FindOneOptions<Service> = {
      where: { id },
      relations: ['cover', 'unit'],
    };

    const service = await this.serviceRepository.findOne(options);

    if (!service) {
      throw new NotFoundException('Service not found');
    }

    return service;
  }

  async updateService(
    id: number,
    updateServiceDto: UpdateServiceDto,
    coverImage: Express.Multer.File,
  ): Promise<Service> {
    const service = await this.findOneById(id);
    if (!service) {
      throw new NotFoundException('Service not found');
    }

    let coverImageUrl: string;
    try {
      const uploadedCoverImage = await this.cloudinaryService.uploadFile(
        coverImage,
      );
      coverImageUrl = uploadedCoverImage.url;
    } catch (err) {
      console.error(err);
      throw new InternalServerErrorException('Failed to upload cover image');
    }

    const updatedService: DeepPartial<Service> = {
      ...updateServiceDto,
      cover: {
        url: coverImageUrl,
        ownerType: ImageOwnerType.SERVICE,
      },
    };

    const savedService = await this.serviceRepository.save({
      ...service,
      ...updatedService,
    });

    return savedService;
  }

  async removeById(id: number): Promise<void> {
    await this.connection.transaction(async (manager) => {
      const serviceRepository: Repository<Service> =
        manager.getRepository(Service);
      const imageRepository: Repository<Image> = manager.getRepository(Image);

      const service = await serviceRepository.find({
        where: { id },
        relations: ['cover'],
      });

      if (service.length === 0) {
        throw new NotFoundException('Service not found');
      }

      const image = service[0].cover;

      await serviceRepository.remove(service[0]);

      if (image) {
        await imageRepository.remove(image);
      }
    });
  }
}
