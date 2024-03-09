import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  Logger,
  NotAcceptableException,
  NotFoundException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { CreateBundleDto } from "@app/dto/create-bundle.dto";
import {
  UpdateBundleAsAdminDto,
  UpdateBundleDto,
} from "@app/dto/update-bundle.dto";
import { Bundle } from "@app/entities/bundle.entity";
import { FindManyOptions, FindOneOptions, Repository } from "typeorm";
import { getPaginationResult } from "@app/utils";
import { ShopsService } from "@app/services/shops.service";
import { Shop } from "@app/entities/shop.entity";
import { ServicesService } from "@app/services/services.service";
import { FindBundlesQueryDto } from "@app/dto/find-bundles-query.dto";
import { BundleDto } from "@app/dto/bundle.dto";
import { GenericValidationError } from "@app/dto/validation-error.dto";

@Injectable()
export class BundlesService {
  private readonly logger = new Logger(BundlesService.name);

  constructor(
    @InjectRepository(Bundle)
    private readonly repo: Repository<Bundle>,
    private readonly shopsService: ShopsService,
    private readonly servicesService: ServicesService,
  ) {}

  /**
   * Create a new bundle
   * @param id Shop ID or User ID
   * @param dto Bundle data
   * @param servicesIds List of service IDs to bundle
   * @param asAdmin Whether the request is made by an admin
   */
  async create(
    id: string,
    { servicesIds, ...dto }: CreateBundleDto,
    asAdmin?: boolean,
  ): Promise<BundleDto> {
    let shop: Shop | null;
    const options: FindOneOptions<Shop> = {
      relations: { services: true },
      select: {
        id: true,
        services: { id: true },
      },
    };
    if (asAdmin) {
      shop = await this.shopsService.findOneById(id, options);
    } else {
      shop = await this.shopsService.findOneByUserId(id, options);
    }
    if (!shop) {
      throw new NotAcceptableException("No shop found!");
    }

    // Check if the shop has services
    if (!shop.services?.length) {
      throw new BadRequestException(
        GenericValidationError.errorFrom({
          property: "servicesIds",
          message: "Your shop has no services to bundle",
        }),
      );
    }

    // Check if all services are valid
    const servicesToBundle = shop.services.filter((service) =>
      servicesIds.includes(service.id),
    );
    if (servicesToBundle.length !== servicesIds.length) {
      throw new BadRequestException(
        GenericValidationError.errorFrom({
          property: "servicesIds",
          message: "Could not find all services specified in the request",
        }),
      );
    }

    const newBundle = Bundle.create({
      ...dto,
      services: servicesToBundle,
      shop,
    });
    const bundle = await this.repo.save(newBundle);
    return BundleDto.fromEntity(bundle);
  }

  async createBundleAsShopOwner(
    dto: CreateBundleDto,
    user: ActiveUserData,
  ): Promise<BundleDto> {
    return await this.create(user.sub, dto);
  }

  async updateBundleAsShopOwner(
    dto: UpdateBundleDto & { id: number; userId: string },
  ): Promise<BundleDto> {
    const { id, userId, servicesIds, ...changes } = dto;
    const shop = await this.shopsService.findOneByUserId(userId, {
      relations: { bundles: true, services: true },
      select: { id: true, services: { id: true }, bundles: { id: true } },
    });
    const bundle = shop?.bundles?.find((i) => i.id === id);
    if (!bundle) throw new NotFoundException("Bundle not found!");

    const bundleToUpdate: Partial<Bundle> = { id: bundle.id, ...changes };

    if (servicesIds?.length) {
      const newServices = shop?.services?.filter((i) =>
        servicesIds.includes(i.id),
      );

      if (newServices?.length !== servicesIds.length) {
        throw new BadRequestException(
          GenericValidationError.errorFrom({
            property: "servicesIds",
            message: "Could not find all services specified in the request",
          }),
        );
      }

      bundleToUpdate.services = newServices;
    }

    await this.repo.save(bundleToUpdate);
    const bundleToReturn = await this.repo.findOneOrFail({
      where: { id },
      select: BundleDto.Select,
      relations: BundleDto.Relations,
    });
    return BundleDto.fromEntity(bundleToReturn);
  }

  async updateBundleAsAdmin(
    dto: UpdateBundleAsAdminDto & { id: number },
  ): Promise<BundleDto> {
    const { id, servicesIds, shopId, ...changes } = dto;
    const shop = await this.shopsService.findOneById(shopId, {
      relations: { bundles: true, services: true },
      select: { id: true, services: { id: true }, bundles: { id: true } },
    });
    const bundle = shop?.bundles?.find((i) => i.id === id);
    if (!bundle) throw new NotFoundException("Bundle not found!");

    const bundleToUpdate: Partial<Bundle> = { id: bundle.id, ...changes };

    if (servicesIds?.length) {
      const newServices = shop?.services?.filter((i) =>
        servicesIds.includes(i.id),
      );

      if (newServices?.length !== servicesIds.length) {
        throw new BadRequestException(
          GenericValidationError.errorFrom({
            property: "servicesIds",
            message: "Could not find all services specified in the request",
          }),
        );
      }

      bundleToUpdate.services = newServices;
    }

    await this.repo.save(bundleToUpdate);
    const bundleToReturn = await this.repo.findOneOrFail({
      where: { id },
      select: BundleDto.Select,
      relations: BundleDto.Relations,
    });
    return BundleDto.fromEntity(bundleToReturn);
  }

  async find(options?: FindManyOptions<Bundle>) {
    return this.repo.find(options);
  }

  async findAll(
    params: FindBundlesQueryDto,
  ): Promise<FindManyResponse<BundleDto>> {
    const { offset = 0, limit = 10 } = params;

    const [data, total] = await getPaginationResult<Bundle>({
      repo: this.repo,
      select: BundleDto.Select,
      params,
      queryFields: ["name", "description"],
      filters: {
        active: params.active,
      },
    });

    const bundlesToReturn = data.map(BundleDto.fromEntity);
    return { data: bundlesToReturn, total, offset, limit };
  }

  async findOwnedBundles(activeUser: ActiveUserData): Promise<BundleDto[]> {
    const shop = await this.shopsService.findOneByUserId(activeUser.sub, {
      select: { bundles: BundleDto.Select },
      relations: { bundles: BundleDto.Relations },
    });
    if (!shop) {
      throw new NotAcceptableException(
        "Could not find a shop linked to the authorized user",
      );
    }

    return shop.bundles?.map(BundleDto.fromEntity) ?? [];
  }

  async findOneById(id: number): Promise<BundleDto> {
    const bundle = await this.repo.findOne({
      where: { id },
      select: BundleDto.Select,
      relations: BundleDto.Relations,
    });

    if (!bundle) {
      throw new NotFoundException("Bundle not found");
    }

    return BundleDto.fromEntity(bundle);
  }

  async findOwnShopBundles(activeUser: ActiveUserData): Promise<BundleDto[]> {
    const services = await this.repo.find({
      where: {
        shop: {
          user: { id: activeUser.sub },
        },
      },
      select: BundleDto.Select,
      relations: BundleDto.Relations,
    });

    return services.map(BundleDto.fromEntity);
  }

  async deleteById(id: number): Promise<void> {
    const bundle = await this.repo.findOneBy({ id });
    if (!bundle) throw new NotFoundException();
    await this.repo.remove(bundle);
    return;
  }

  async deleteBundleAsShopOwner(
    id: number,
    user: ActiveUserData,
  ): Promise<void> {
    const shop = await this.shopsService.findOneByUserId(user.sub, {
      relations: { bundles: true },
      select: { id: true, bundles: { id: true } },
    });

    if (!shop) {
      throw new NotAcceptableException(
        "Could not find a shop linked to the authorized user",
      );
    }

    const bundle = shop.bundles?.find((i) => i.id === id);
    if (!bundle) {
      throw new ForbiddenException(
        `The target shop does not have a bundle with id ${id}`,
      );
    }

    await this.repo.remove(bundle);
  }
}
