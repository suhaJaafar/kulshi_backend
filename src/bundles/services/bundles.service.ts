import {
  BadRequestException,
  ForbiddenException,
  Injectable,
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
import { DbTransactionService } from "@app/services/db-transaction.service";

@Injectable()
export class BundlesService {
  constructor(
    @InjectRepository(Bundle)
    private readonly repo: Repository<Bundle>,
    private readonly shopsService: ShopsService,
    private readonly dbTransactionService: DbTransactionService,
    private readonly servicesService: ServicesService,
  ) {}

  async create({
    shop,
    shopId,
    servicesIds,
    ...dto
  }: CreateBundleDto & { shopId?: string; shop?: Shop }): Promise<Bundle> {
    if (!shop && !shopId) throw new BadRequestException("No shop provided");
    const shopToUpdate = shop ?? (await this.shopsService.findOneById(shopId!));
    if (!shopToUpdate) {
      throw new BadRequestException(`No shop found matching the ID: ${shopId}`);
    }

    return this.dbTransactionService.runInTransaction(async (runner) => {
      // Get services
      const services = await this.servicesService.findAllByShopId(
        shopToUpdate.id,
        servicesIds,
      );

      // Check if all services are valid
      if (services.length !== servicesIds.length) {
        throw new BadRequestException(
          "Could not find all services specified in the request",
        );
      }

      // Create bundle
      const newBundle = Bundle.create({
        ...dto,
        services,
      });

      // Add bundle to shop
      if (shopToUpdate.bundles?.length) {
        shopToUpdate.bundles.push(newBundle);
      } else {
        shopToUpdate.bundles = [newBundle];
      }

      // Save everything
      await runner.manager.save(Shop, shopToUpdate);
      return newBundle;
    });
  }

  async createBundleAsShopOwner(
    dto: CreateBundleDto,
    user: ActiveUserData,
  ): Promise<Bundle> {
    const shop = await this.shopsService.findOneByUserId(user.sub);
    if (!shop)
      throw new BadRequestException(
        "Could not find a shop linked to the authorized user",
      );

    return await this.create({ ...dto, shop });
  }

  async update(
    id: number,
    { servicesIds, ...updateBundleDto }: UpdateBundleDto,
    shop: Shop,
  ): Promise<Bundle> {
    return await this.dbTransactionService.runInTransaction(async (runner) => {
      // Get bundle by ID
      const bundle = await this.findOneById(id, { relations: { shop: true } });
      if (!bundle) throw new NotFoundException("Bundle not found!");

      // Check if the bundle belongs to the shop
      if (bundle.shop.id !== shop.id) {
        throw new ForbiddenException("The bundle does not belong to the shop");
      }

      // Update other properties of the bundle
      const updatedBundle = runner.manager.merge<Bundle>(
        Bundle,
        bundle,
        updateBundleDto,
      );

      if (servicesIds && servicesIds.length > 0) {
        // Get updated services by IDs from the DTO
        const services = await this.servicesService.findAllByShopId(
          shop.id,
          servicesIds,
        );

        if (services.length !== servicesIds.length) {
          throw new BadRequestException(
            "Could not find all services specified in the request",
          );
        }

        updatedBundle.services = services;
      }

      // Save the updated bundle
      return await runner.manager.save(updatedBundle);
    });
  }

  async updateBundleAsShopOwner(
    id: number,
    updateBundleDto: UpdateBundleDto,
    user: ActiveUserData,
  ): Promise<Bundle> {
    const shop = await this.shopsService.findOneByUserId(user.sub);
    if (!shop)
      throw new BadRequestException(
        "Could not find a shop linked to the authorized user",
      );

    return await this.update(id, updateBundleDto, shop);
  }

  async updateBundleAsAdmin(
    id: number,
    { shopId, ...updateBundleDto }: UpdateBundleAsAdminDto,
  ): Promise<Bundle> {
    const shop = await this.shopsService.findOneById(shopId);
    if (!shop) {
      throw new BadRequestException(
        "Could not find a shop linked to the authorized user",
      );
    }

    return await this.update(id, updateBundleDto, shop);
  }

  async find(options?: FindManyOptions<Bundle>) {
    return this.repo.find(options);
  }

  async findAll(
    params: FindBundlesQueryDto,
  ): Promise<FindManyResponse<Bundle>> {
    const { offset = 0, limit = 10 } = params;

    const [data, total] = await getPaginationResult<Bundle>({
      repo: this.repo,
      params,
      queryFields: ["name", "description"],
      filters: {
        active: params.active,
      },
    });

    return { data, total, offset, limit };
  }

  async findOneById(
    id: number,
    options?: FindOneOptions<Bundle>,
  ): Promise<Bundle> {
    const Option: FindOneOptions<Bundle> = {
      ...options,
      where: { ...options?.where, id },
    };

    const bundle = await this.repo.findOne(Option);

    if (!bundle) {
      throw new NotFoundException("Bundle not found");
    }

    return bundle;
  }

  async delete(id: number): Promise<void> {
    const bundle = await this.findOneById(id);
    if (!bundle) throw new NotFoundException();
    await this.repo.remove(bundle);
    return;
  }

  async deleteBundleAsShopOwner(
    id: number,
    user: ActiveUserData,
  ): Promise<void> {
    const shop = await this.shopsService.findOneByUserId(user.sub);

    if (!shop) {
      throw new BadRequestException(
        "Could not find a shop linked to the authorized user",
      );
    }

    if (!shop.bundles?.map((i) => i.id).includes(id)) {
      throw new ForbiddenException(
        `The target shop does not have a bundle with id ${id}`,
      );
    }

    return this.delete(id);
  }
}
