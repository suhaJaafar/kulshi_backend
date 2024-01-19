import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  Logger,
  NotFoundException,
  UnauthorizedException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { FindManyOptions, FindOneOptions, In, Repository } from "typeorm";
import { CreateServiceDto } from "@app/dto/create-service.dto";
import { UpdateServiceDto } from "@app/dto/update-service.dto";
import { DbTransactionService } from "@app/services/db-transaction.service";
import { CloudinaryService } from "@app/vendors/cloudinary";
import { Service } from "@app/entities/service.entity";
import { ImageOwnerType } from "@app/enums";
import { KulImage } from "@app/entities/kul-image.entity";
import { UnitsService } from "@app/services/units.service";
import { ShopsService } from "@app/services/shops.service";
import { Shop } from "@app/entities/shop.entity";
import { KulUnit } from "@app/entities/unit.entity";
import { FindServicesQueryDto } from "@app/dto/find-services-query.dto";
import {
  conflictBoundary,
  getPaginationResult,
  intOutOfRangeBoundary,
} from "@app/utils";
import { Category } from "@app/entities/category.entity";

@Injectable()
export class ServicesService {
  private readonly logger = new Logger(ServicesService.name);
  constructor(
    @InjectRepository(Service)
    private readonly repo: Repository<Service>,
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
            queryRunner.manager.getRepository<Category>("Category");
          const unit = await this.unitsService.findOneById(dto.unitId);
          if (!unit) throw new BadRequestException("Unit not found");

          const category = await categoryRepo.findOne({
            where: { id: dto.categoryId },
          });
          if (!category) throw new BadRequestException("Category not found");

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
      let photoUploadError: boolean = false;
      if (uploadedCoverImage) {
        // Delete uploaded cover image from Cloudinary
        try {
          await this.cloudinaryService.deleteFile(uploadedCoverImage.public_id);
        } catch (error) {
          this.logger.error(error);
          photoUploadError = true;
        }
      }

      intOutOfRangeBoundary(err);
      conflictBoundary(err);
      if (photoUploadError) {
        throw new InternalServerErrorException("Failed to upload image");
      }
      throw err;
    }
  }

  async createAsShopOwner(
    dto: CreateServiceDto,
    user: ActiveUserData,
  ): Promise<Service> {
    const shop = await this.shopsService.findOneByUserId(user.sub);
    if (!shop) throw new UnauthorizedException("Shop not found");

    return this.createService(dto, shop);
  }

  async find(options?: FindManyOptions<Service>) {
    return this.repo.find(options);
  }

  async findAll(
    params: FindServicesQueryDto = {},
  ): Promise<FindManyResponse<Service>> {
    const { offset = 0, limit = 10 } = params;

    const [data, total] = await getPaginationResult<Service>({
      repo: this.repo,
      params,
      queryFields: ["id", "name", "description"],
      filters: {
        active: params.active,
      },
    });

    return { data, total, offset, limit };
  }

  async findAllByShopId(
    shopId: string,
    servicesIds?: number[],
  ): Promise<Service[]> {
    return this.repo.find({
      where: {
        id: servicesIds ? In(servicesIds) : undefined,
        shop: { id: shopId },
      },
    });
  }

  findOneById(
    id: number,
    options: FindOneOptions<Service> = {},
  ): Promise<Service | null> {
    return this.repo.findOne({
      ...options,
      where: { ...options?.where, id },
    });
  }

  async updateServiceById(
    service: Service,
    { file, unitId, categoryId, ...dto }: UpdateServiceDto,
  ): Promise<Service> {
    let uploadedImage: CloudinaryResponse;
    let oldCover: KulImage;
    return await this.dbTransactionService
      .runInTransaction(async (runner) => {
        const updatedService = this.repo.merge(service, dto);

        if (unitId) {
          const unit = await runner.manager.findOneBy(KulUnit, { id: unitId });
          if (!unit) throw new BadRequestException("Unit not found");

          updatedService.unit = unit;
        }

        if (categoryId) {
          const category = await runner.manager.findOneBy(Category, {
            id: categoryId,
          });
          if (!category) throw new BadRequestException("Category not found");

          updatedService.category = category;
        }

        if (file) {
          try {
            uploadedImage = await this.cloudinaryService.uploadFile(file);
          } catch (error) {
            this.logger.error(error);
            throw new InternalServerErrorException("Failed to upload image");
          }
          if (updatedService.cover) oldCover = updatedService.cover;
          updatedService.cover = KulImage.create({
            url: uploadedImage.url,
            ownerType: ImageOwnerType.SERVICE,
            publicId: uploadedImage.public_id,
          });
        }

        await runner.manager.save(updatedService);
        if (oldCover) await runner.manager.remove(KulImage, oldCover);
        return updatedService;
      })
      .catch(async (err) => {
        if (uploadedImage?.publicId) {
          try {
            await this.cloudinaryService.deleteFile(uploadedImage.publicId);
          } catch (error) {
            this.logger.error(error);
          }
        }
        intOutOfRangeBoundary(err);
        throw err;
      });
  }

  async updateAsShopOwner(
    id: number,
    dto: UpdateServiceDto,
    user: ActiveUserData,
  ): Promise<Service> {
    const service = await this.repo.findOne({
      where: {
        id,
        shop: { user: { id: user.sub } },
      },
    });
    if (!service) throw new NotFoundException();

    return this.updateServiceById(service, dto);
  }

  async removeAsShopOwner(id: number, user: ActiveUserData): Promise<void> {
    const service = await this.repo.findOne({
      where: {
        id,
        shop: { user: { id: user.sub } },
      },
    });
    if (!service) throw new NotFoundException();

    await this.repo.remove(service);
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
