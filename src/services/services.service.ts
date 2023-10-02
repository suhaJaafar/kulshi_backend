import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { CreateServiceDto } from './dto/create-service.dto';
import { UpdateServiceDto } from './dto/update-service.dto';
import { DbTransactionService } from '../common/services/db-transaction';
import { CloudinaryService } from '../cloudinary/cloudinary.service';
import { InjectRepository } from '@nestjs/typeorm';
import { Service } from './entities/service.entity';
import { FindOneOptions, Repository, SelectQueryBuilder } from 'typeorm';
import { ImageOwnerType } from '../images/enums';
import { KulImage } from '../images/entities/kul-image.entity';
import { ActiveUserData } from '../iam/interfaces/active-user-data.interface';
import { CloudinaryResponse } from '../cloudinary/interfaces/cloudinary-response';
import { UnitsService } from '../units/units.service';
import { ShopsService } from '../shops/shops.service';
import { Shop } from '../shops/entities/shop.entity';
import { KulUnit } from '../units/entities/unit.entity';
import {
  FindServicesQueryDto,
  OrderProps,
} from './dto/find-services-query.dto';
import { getPaginationOptions } from '../common/utils/pagination.util';
import { Category } from '../categories/entities/category.entity';
import { conflictBoundary } from '../common/utils/error-boundaries.util';

@Injectable()
export class ServicesService {
  constructor(
    @InjectRepository(Service)
    private readonly serviceRepository: Repository<Service>,
    private readonly unitsService: UnitsService,
    private readonly shopsService: ShopsService,
    private readonly cloudinaryService: CloudinaryService,
    private readonly dbTransactionService: DbTransactionService,
  ) {}

  async createService(dto: CreateServiceDto, shop: Shop): Promise<Service> {
    const { file, ...rest } = dto;

    let uploadedCoverImage: CloudinaryResponse | undefined;

    try {
      return await this.dbTransactionService.runInTransaction(
        async (queryRunner) => {
          const categoryRepo =
            queryRunner.manager.getRepository<Category>('Category');
          const unit = await this.unitsService.findOneById(dto.unitId);
          if (!unit) throw new NotFoundException('Unit not found');

          const category = await categoryRepo.findOne({
            where: { id: dto.categoryId },
          });
          if (!category) throw new NotFoundException('Category not found');

          const newService = Service.create({
            ...rest,
            unit,
            shop,
            category,
          });

          // Upload cover image to Cloudinary
          if (file) {
            uploadedCoverImage = await this.cloudinaryService.uploadFile(file);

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

      conflictBoundary(err);
      throw new InternalServerErrorException();
    }
  }

  async createAsShopOwner(
    dto: CreateServiceDto,
    user: ActiveUserData,
  ): Promise<Service> {
    const shop = await this.shopsService.findOneByUserId(user.sub);
    if (!shop) throw new NotFoundException('Shop not found');

    return this.createService(dto, shop);
  }

  async findAll(
    params: FindServicesQueryDto = {},
  ): Promise<FindManyResponse<Service>> {
    const { offset = 0, limit = 10, orderBy } = params;

    const options = getPaginationOptions<Service>(params);

    let queryBuilder: SelectQueryBuilder<Service> = this.serviceRepository
      .createQueryBuilder('service')
      .leftJoin('service.popularity', 'popularity')
      .addSelect('popularity.totalViews', 'popularity_totalViews')
      .groupBy('service.id, popularity.totalViews')
      .skip(options.skip)
      .take(options.take);

    if (orderBy === 'popularity') {
      queryBuilder = queryBuilder.orderBy('popularity_totalViews', 'DESC');
    } else if (orderBy && OrderProps.includes(orderBy)) {
      queryBuilder = queryBuilder.orderBy(`service.${orderBy}`, 'ASC');
    }

    // Add availability filter if specified
    if (params.available !== undefined) {
      queryBuilder = queryBuilder.andWhere('service.available = :available', {
        available: params.available,
      });
    }

    const [data, total] = await queryBuilder.getManyAndCount();

    return { data, total, offset, limit };
  }

  findOneById(
    id: number,
    options: FindOneOptions<Service> = {},
  ): Promise<Service | null> {
    return this.serviceRepository.findOne({
      where: { id },
      ...options,
    });
  }

  async updateServiceById(
    id: number,
    { file, unitId, categoryId, ...dto }: UpdateServiceDto,
  ): Promise<Service> {
    const service = await this.serviceRepository.findOne({
      where: { id },
    });
    if (!service) throw new NotFoundException();

    let uploadedImage: CloudinaryResponse;
    let oldCover: KulImage;
    return await this.dbTransactionService
      .runInTransaction(async (runner) => {
        const updatedService = this.serviceRepository.merge(service, dto);

        if (unitId) {
          const unit = await runner.manager.findOneBy(KulUnit, { id: unitId });
          if (!unit) throw new BadRequestException('Unit not found');

          updatedService.unit = unit;
        }

        if (categoryId) {
          const category = await runner.manager.findOneBy(Category, {
            id: categoryId,
          });
          if (!category) throw new BadRequestException('Category not found');

          updatedService.category = category;
        }

        if (file) {
          try {
            uploadedImage = await this.cloudinaryService.uploadFile(file);
          } catch (error) {
            console.error(error);
            throw new InternalServerErrorException('Failed to upload image');
          }
          if (updatedService.cover) oldCover = updatedService.cover;
          updatedService.cover = KulImage.create({
            url: uploadedImage.url,
            ownerType: ImageOwnerType.SERVICE,
            publicId: uploadedImage.public_id,
          });
          await runner.manager.remove(KulImage, oldCover);
        }

        return runner.manager.save(updatedService);
      })
      .catch(async (err) => {
        if (uploadedImage?.publicId) {
          await this.cloudinaryService.deleteFile(uploadedImage.publicId);
        }
        throw err;
      });
  }

  async updateAsShopOwner(
    id: number,
    dto: UpdateServiceDto,
    user: ActiveUserData,
  ): Promise<Service> {
    const service = await this.serviceRepository.findOne({
      where: {
        id,
        shop: { user: { id: user.sub } },
      },
    });
    if (!service) throw new NotFoundException();

    return this.updateServiceById(id, dto);
  }

  async removeAsShopOwner(id: number, user: ActiveUserData): Promise<void> {
    const service = await this.serviceRepository.findOne({
      where: {
        id,
        shop: { user: { id: user.sub } },
      },
    });
    if (!service) throw new NotFoundException();

    await this.serviceRepository.remove(service);
    return;
  }

  async removeCoverAsShopOwner(
    id: number,
    user: ActiveUserData,
  ): Promise<void> {
    await this.dbTransactionService.runInTransaction(async (runner) => {
      const image = await runner.manager.findOne(KulImage, {
        where: {
          service: { id },
          shop: { user: { id: user.sub } },
        },
      });
      if (!image) throw new NotFoundException();

      await runner.manager.remove(image);
      return;
    });
    return;
  }
}
