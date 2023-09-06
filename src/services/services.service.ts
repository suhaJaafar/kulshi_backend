import {
  BadRequestException,
  ConflictException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { CreateServiceDto } from './dto/create-service.dto';
import { UpdateServiceDto } from './dto/update-service.dto';
import { DbTransactionService } from '../common/services/db-transaction';
import { CloudinaryService } from '../cloudinary/cloudinary.service';
import { InjectRepository } from '@nestjs/typeorm';
import { Service } from './entities/service.entity';
import { FindOneOptions, Repository } from 'typeorm';
import { ImageOwnerType } from '../images/enums';
import { KulImage } from '../images/entities/kul-image.entity';
import { ActiveUserData } from '../iam/interfaces/active-user-data.interface';
import { CloudinaryResponse } from '../cloudinary/interfaces/cloudinary-response';
import { UnitsService } from '../units/units.service';
import { UsersService } from '../users/users.service';
import { ShopsService } from '../shops/shops.service';
import { Shop } from '../shops/entities/shop.entity';
import { Unit } from '../units/entities/unit.entity';
import { FindServicesQueryDto } from './dto/find-services-query.dto';
import { getPaginationOptions } from '../common/utils/pagination.util';
import { Category } from '../categories/entities/category.entity';
import { PopularityService } from 'src/popularity/popularity.service';

@Injectable()
export class ServicesService {
  constructor(
    @InjectRepository(Service)
    private readonly serviceRepository: Repository<Service>,
    private readonly unitsService: UnitsService,
    private readonly usersService: UsersService,
    private readonly shopsService: ShopsService,
    // private readonly popularityService: PopularityService,
    private readonly cloudinaryService: CloudinaryService,
    private readonly dbTransactionService: DbTransactionService,
  ) {}

  async createService(
    createServiceDto: CreateServiceDto,
    shop: Shop,
  ): Promise<Service> {
    const { cover: coverImage, ...rest } = createServiceDto;

    let uploadedCoverImage: CloudinaryResponse | undefined;

    try {
      return await this.dbTransactionService.runInTransaction(
        async (queryRunner) => {
          const categoryRepo =
            queryRunner.manager.getRepository<Category>('Category');
          const unit = await this.unitsService.findOneById(
            createServiceDto.unitId,
          );
          const category = await categoryRepo.findOne({
            where: { id: createServiceDto.categoryId },
          });
          if (!category) throw new NotFoundException('Category not found');

          const newService = Service.create({
            ...rest,
            unit,
            shop,
            category,
          });

          // Upload cover image to Cloudinary
          if (coverImage) {
            uploadedCoverImage = await this.cloudinaryService.uploadFile(
              coverImage,
            );

            // Create cover image
            const cover = new KulImage();
            cover.url = uploadedCoverImage.url;
            cover.publicId = uploadedCoverImage.public_id;
            cover.ownerType = ImageOwnerType.SERVICE;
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
      if (err.code === pgUniqueViolationCode) throw new ConflictException();
      throw new InternalServerErrorException();
    }
  }

  async createServiceByUser(
    createServiceDto: CreateServiceDto,
    user: ActiveUserData,
  ): Promise<Service> {
    const shopOwner = await this.usersService.findOneById(user.sub, {
      relations: ['shop'],
    });
    if (!shopOwner?.shop) throw new NotFoundException('Shop not found');
    return this.createService(createServiceDto, shopOwner.shop);
  }

  async findAll(
    params: FindServicesQueryDto = {},
  ): Promise<FindManyResponse<Service>> {
    const { offset = 0, limit = 10 } = params;
    const options = getPaginationOptions<Service>(params);
    options.relations = ['cover', 'unit'];
    // Availability filter
    if (params.available !== undefined) {
      options.where = { ...options.where, available: params.available };
    }

    options.skip = offset;
    options.take = limit;

    const [data, total] = await this.serviceRepository.findAndCount(options);
    return { data, total, offset, limit };
  }

  async findOneById(
    id: number,
    options: FindOneOptions<Service> = {},
  ): Promise<Service> {
    const service = await this.serviceRepository.findOne({
      where: { id },
      relations: ['cover', 'unit'],
      ...options,
    });
    if (!service) throw new NotFoundException('Service not found');
    return service;
  }

  async findServiceById(
    id: number,
    options: FindOneOptions<Service> = {},
  ): Promise<Service> {
    const service = await this.serviceRepository.findOne({
      where: { id },
      relations: ['cover', 'unit'],
      ...options,
    });
    if (!service) throw new NotFoundException('Service not found');

    // if (service) {
    //   await this.popularityService.increaseTotalViews(service, {
    //     viewsTotal: 1,
    //     viewsWeekly: 1,
    //   });
    // }
    return service;
  }

  async updateServiceById(
    id: number,
    { cover, unitId, ...updateServiceDto }: UpdateServiceDto,
  ): Promise<Service> {
    const service = await this.serviceRepository.findOne({
      where: { id },
      relations: ['shop', 'unit', 'cover'],
    });

    if (!Object.values(updateServiceDto).length && !cover && !unitId) {
      throw new BadRequestException('No data provided');
    }

    if (!service) throw new BadRequestException('Owner Service not found');

    let unit: Unit | undefined;
    if (unitId) {
      try {
        unit = await this.unitsService.findOneById(unitId);
      } catch (err) {
        throw new BadRequestException(err.message);
      }
    }

    let uploadedImage: CloudinaryResponse;

    return await this.dbTransactionService
      .runInTransaction(async (queryRunner) => {
        const updatedService = this.serviceRepository.merge(
          service,
          updateServiceDto,
        );
        if (unit) updatedService.unit = unit;

        if (cover) {
          if (service.cover) {
            const oldCover = service.cover;
            service.cover = null;
            await queryRunner.manager.save(service);
            await queryRunner.manager.getRepository(KulImage).remove(oldCover);
          }
          uploadedImage = await this.cloudinaryService.uploadFile(cover);
          updatedService.cover = KulImage.create({
            url: uploadedImage.url,
            ownerType: ImageOwnerType.SERVICE,
            publicId: uploadedImage.public_id,
          });
        }

        return queryRunner.manager.save(updatedService);
      })
      .catch(async (err) => {
        if (uploadedImage?.publicId) {
          await this.cloudinaryService.deleteFile(uploadedImage.publicId);
        }
        throw err;
      });
  }

  async updateServiceByIdAndOwner(
    id: number,
    updateServiceDto: UpdateServiceDto,
    user: ActiveUserData,
  ): Promise<Service> {
    const service = await this.findOneById(id, { relations: ['shop'] });
    const shopOwner = await this.usersService.findOneById(user.sub, {
      relations: ['shop'],
    });
    if (service.shop?.id !== shopOwner?.shop?.id)
      throw new UnauthorizedException('Unauthorized');

    return this.updateServiceById(id, updateServiceDto);
  }

  async removeServiceById(id: number): Promise<void> {
    const service = await this.findOneById(id, {
      relations: ['shop', 'cover'],
    });

    await this.dbTransactionService.runInTransaction(async (runner) => {
      const imageRepository = runner.manager.getRepository(KulImage);
      const image = service.cover;
      await this.serviceRepository.remove(service);
      if (image) await imageRepository.remove(image);
    });

    return;
  }

  async removeServiceByIdAndOwner(
    id: number,
    user: ActiveUserData,
  ): Promise<void> {
    const service = await this.findOneById(id, { relations: ['shop'] });
    const shopOwner = await this.usersService.findOneById(user.sub, {
      relations: ['shop'],
    });
    if (service.shop?.id !== shopOwner?.shop?.id)
      throw new UnauthorizedException('Unauthorized');

    return this.removeServiceById(id);
  }

  async removeCoverById(id: number): Promise<void> {
    const service = await this.findOneById(id, { relations: ['cover'] });
    const image = service.cover;
    if (!image) throw new NotFoundException('Cover not found');

    await this.dbTransactionService.runInTransaction(async (runner) => {
      const imageRepository = runner.manager.getRepository(KulImage);
      service.cover = null;
      await runner.manager.save(service);
      await imageRepository.remove(image);
    });
    return;
  }

  async removeServiceCoverByIdAndOwner(
    id: number,
    user: ActiveUserData,
  ): Promise<void> {
    const service = await this.findOneById(id, { relations: ['shop'] });
    const shopOwner = await this.usersService.findOneById(user.sub, {
      relations: ['shop'],
    });
    if (service.shop?.id !== shopOwner?.shop?.id)
      throw new UnauthorizedException('Unauthorized');

    return this.removeCoverById(id);
  }
}
