import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  Logger,
  NotFoundException,
  UnauthorizedException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { FindManyOptions, FindOneOptions, Repository } from "typeorm";
import { CreateServiceDto } from "@app/dto/create-service.dto";
import { UpdateServiceDto } from "@app/dto/update-service.dto";
import { DbTransactionService } from "@app/services/db-transaction.service";
import { CloudinaryService } from "@app/vendors/cloudinary";
import { Service } from "@app/entities/service.entity";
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
import { ServiceDto } from "@app/dto/service.dto";
import { ImageOwnerType, ValidationConstraint } from "@app/enums";
import { GenericValidationError } from "@app/dto/validation-error.dto";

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

  async createService(dto: CreateServiceDto, shop: Shop): Promise<ServiceDto> {
    try {
      return await this.dbTransactionService.runInTransaction(
        async (runner) => {
          const categoryRepo =
            runner.manager.getRepository<Category>("Category");
          const unit = await runner.manager.findOneBy(KulUnit, {
            id: dto.unitId,
          });
          if (!unit)
            throw new BadRequestException(
              GenericValidationError.errorFrom<CreateServiceDto>({
                property: "unitId",
                message: "Unit not found",
                constraint: ValidationConstraint.Exists,
              }),
            );

          const category = await categoryRepo.findOne({
            where: { id: dto.categoryId },
          });
          if (!category)
            throw new BadRequestException(
              GenericValidationError.errorFrom<CreateServiceDto>({
                property: "categoryId",
                message: "Category not found",
                constraint: ValidationConstraint.Exists,
              }),
            );

          const newService = Service.create({
            ...dto,
            unit,
            shop,
            category,
          });

          // Save everything
          const savedService = await runner.manager.save(newService);
          return ServiceDto.fromEntity(savedService);
        },
      );
    } catch (err) {
      intOutOfRangeBoundary(err);
      conflictBoundary(err);
      throw err;
    }
  }

  async createAsShopOwner(
    dto: CreateServiceDto,
    user: ActiveUserData,
  ): Promise<ServiceDto> {
    const shop = await this.shopsService.findOneByUserId(user.sub);
    if (!shop) throw new UnauthorizedException("Shop not found");

    return await this.createService(dto, shop);
  }

  async find(options?: FindManyOptions<Service>) {
    return this.repo.find(options);
  }

  async findAll(
    params: FindServicesQueryDto = {},
  ): Promise<FindManyResponse<ServiceDto>> {
    const { offset = 0, limit = 10 } = params;

    const [data, total] = await getPaginationResult<Service>({
      repo: this.repo,
      params,
      select: ServiceDto.Select,
      queryFields: ["id", "name", "summary"],
      filters: {
        active: params.active,
      },
    });

    return { data: data.map(ServiceDto.fromEntity), total, offset, limit };
  }

  async findOwnShopServices(
    activeUser: ActiveUserData,
    withInactive: boolean,
  ): Promise<ServiceDto[]> {
    const services = await this.repo.find({
      where: {
        active: withInactive ? undefined : true,
        shop: {
          user: { id: activeUser.sub },
        },
      },
      select: ServiceDto.Select,
      relations: ServiceDto.Relations,
    });

    return services.map(ServiceDto.fromEntity);
  }

  async findOneById(
    id: number,
    options: FindOneOptions<Service> = {},
  ): Promise<ServiceDto | null> {
    const service = await this.repo.findOne({
      ...options,
      where: { ...options?.where, id },
      select: ServiceDto.Select,
      relations: ServiceDto.Relations,
    });
    if (!service) throw new NotFoundException();
    return ServiceDto.fromEntity(service);
  }

  async updateService(
    id: number,
    { unitId, categoryId, ...dto }: UpdateServiceDto,
    userId?: string,
  ): Promise<ServiceDto> {
    let service: Service | null;
    const options: FindOneOptions<Service> = {
      relations: { cover: true, shop: { categories: true } },
      select: {
        id: true,
        cover: { id: true },
        shop: { id: true, categories: { id: true } },
      },
    };

    if (userId) {
      service = await this.repo.findOne({
        ...options,
        where: {
          id,
          shop: { user: { id: userId } },
        },
      });
    } else {
      service = await this.repo.findOne({
        ...options,
        where: { id },
      });
    }

    return await this.dbTransactionService
      .runInTransaction(async (runner) => {
        if (!service) throw new NotFoundException();

        const changes: Partial<Service> = { ...dto };

        if (typeof unitId === "number") {
          const unit = await runner.manager.findOneBy(KulUnit, { id: unitId });
          if (!unit)
            throw new BadRequestException(
              GenericValidationError.errorFrom<UpdateServiceDto>({
                property: "unitId",
                message: "Unit not found",
                constraint: ValidationConstraint.Exists,
              }),
            );

          changes.unit = unit;
        }

        if (typeof categoryId === "number") {
          const category = service.shop.categories?.find(
            (c) => c.id === categoryId,
          );
          if (!category) {
            throw new BadRequestException(
              GenericValidationError.errorFrom<UpdateServiceDto>({
                property: "categoryId",
                message: "Category not found",
                constraint: ValidationConstraint.Exists,
              }),
            );
          }

          changes.category = category;
        }

        if (typeof changes.priceTo === "number" && changes.priceTo < 0) {
          changes.priceTo = null as any;
        }

        await runner.manager.save(Service, { id, ...changes });
        const newService = await runner.manager.findOneOrFail(Service, {
          where: { id },
          relations: ServiceDto.Relations,
          select: ServiceDto.Select,
        });
        return ServiceDto.fromEntity(newService);
      })
      .catch(async (err) => {
        intOutOfRangeBoundary(err);
        throw err;
      });
  }

  async updateAsShopOwner(
    id: number,
    dto: UpdateServiceDto,
    user: ActiveUserData,
  ): Promise<ServiceDto> {
    return this.updateService(id, dto, user.sub);
  }

  async updateServiceImage(
    id: number,
    file: Express.Multer.File,
    user: ActiveUserData,
  ): Promise<ServiceDto> {
    const service = await this.repo.findOne({
      where: {
        id,
        shop: { user: { id: user.sub } },
      },
      select: { id: true, cover: { id: true } },
      relations: { cover: true },
    });
    if (!service) throw new NotFoundException();

    let uploadedImage: CloudinaryResponse;
    let oldCover: KulImage;
    return await this.dbTransactionService
      .runInTransaction(async (runner) => {
        if (!service) throw new NotFoundException();

        try {
          uploadedImage = await this.cloudinaryService.uploadFile(file);
        } catch (error) {
          this.logger.error(error);
          throw new InternalServerErrorException("Failed to upload image");
        }
        if (service.cover) oldCover = service.cover;
        const cover = KulImage.create({
          url: uploadedImage.secure_url,
          ownerType: ImageOwnerType.Service,
          publicId: uploadedImage.public_id,
        });

        await runner.manager.save(Service, { id, cover });
        if (oldCover) await runner.manager.remove(KulImage, oldCover);
        const newService = await runner.manager.findOneOrFail(Service, {
          where: { id },
          relations: ServiceDto.Relations,
          select: ServiceDto.Select,
        });
        return ServiceDto.fromEntity(newService);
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

  async removeAsShopOwner(id: number, user: ActiveUserData): Promise<void> {
    await this.dbTransactionService.runInTransaction(async (runner) => {
      const service = await runner.manager.findOne(Service, {
        where: {
          id,
          shop: { user: { id: user.sub } },
        },
        relations: { cover: true },
        select: { id: true, cover: { id: true } },
      });
      if (!service) throw new NotFoundException();

      await runner.manager.remove(Service, service);
      if (service.cover) await runner.manager.remove(KulImage, service.cover);
    });
  }

  async removeCoverAsShopOwner(
    id: number,
    user: ActiveUserData,
  ): Promise<void> {
    const service = await this.repo.findOne({
      where: { id, shop: { user: { id: user.sub } } },
      relations: { cover: true, shop: { user: true } },
      select: { id: true, cover: { id: true }, shop: { user: { id: true } } },
    });
    if (!service?.cover) throw new NotFoundException();

    await this.dbTransactionService.runInTransaction(async (runner) => {
      await runner.manager.update(Service, { id }, { cover: null as any });
      await runner.manager.remove(KulImage, service.cover);
    });
  }
}
