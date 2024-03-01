import {
  Connection,
  EntitySubscriberInterface,
  EventSubscriber,
  InsertEvent,
  RemoveEvent,
  UpdateEvent,
} from "typeorm";
import { Shop } from "@app/entities/shop.entity";
import { SearchIndexService } from "@app/services/search-index.service";
import { UserRole } from "@app/enums";
import { User } from "@app/entities/user.entity";
import { Logger } from "@nestjs/common";
import { Service } from "@app/entities/service.entity";
import { Bundle } from "@app/entities/bundle.entity";
import { ServicesService } from "@app/services/services.service";
import { BundlesService } from "@app/services/bundles.service";
import { ShopsService } from "@app/services/shops.service";

@EventSubscriber()
export class ShopSubscriber implements EntitySubscriberInterface<Shop> {
  private readonly logger = new Logger(ShopSubscriber.name);
  constructor(
    connection: Connection,
    private readonly searchIndexService: SearchIndexService,
    private readonly servicesService: ServicesService,
    private readonly bundlesService: BundlesService,
    private readonly shopsService: ShopsService,
  ) {
    connection.subscribers.push(this);
  }

  listenTo(): typeof Shop {
    return Shop;
  }

  async afterInsert(event: InsertEvent<Shop>): Promise<void> {
    try {
      await this.searchIndexService.insertOrUpdateShopIndex(event.entity);
      this.logger.log("Shop index inserted");
    } catch (error) {
      this.logger.error("Error inserting shop into Algolia:", error);
    }
  }

  async afterUpdate(event: UpdateEvent<Shop>): Promise<void> {
    this.logger.debug("Database Entity", JSON.stringify(event.databaseEntity));
    const shop = await event.queryRunner.manager.findOne(Shop, {
      loadEagerRelations: false,
      where: { id: event.databaseEntity.id },
      relations: {
        services: true,
        bundles: true,
        location: true,
      },
    });

    if (!shop) {
      return;
    }

    try {
      await this.searchIndexService.insertOrUpdateShopIndex(shop);
      this.logger.log(`Shop index updated:${shop.id}`);
      
      // Update services and bundles indices
      if (shop.services?.length) {
        await this.searchIndexService.insertOrUpdateServices(
          shop.services,
          shop.location,
        );
      }

      if (shop.bundles?.length) {
        await this.searchIndexService.insertOrUpdateBundles(
          shop.bundles,
          shop.location,
        );
      }

      this.logger.log("Related services and bundles indices updated");
    } catch (error) {
      this.logger.error(
        "Error while updating shop and related entities in Algolia:",
        error,
      );
    }
  }

  async beforeRemove(event: RemoveEvent<Shop>): Promise<void> {
    try {
      const shop = await event.manager.findOne(Shop, {
        where: { id: event.databaseEntity.id },
        relations: {
          services: true,
          bundles: true,
          user: true,
        },
        loadEagerRelations: false,
      });

      // Demote shop owner to user
      if (shop?.user) {
        if (shop.user.roles.includes(UserRole.SHOP)) {
          const updatedUser = shop.user;
          updatedUser.roles = updatedUser.roles.filter(
            (role) => role !== UserRole.SHOP,
          );
          await event.manager.save(User, updatedUser);
          this.logger.log(
            "Shop owner demoted to user:",
            updatedUser.displayName,
          );
        }
      }

      // Cascading will automatically remove service and bundle indexes

      // Remove service indexes
      if (shop?.services?.length) {
        await this.searchIndexService.removeServiceIndexInBatch(shop.services);
        this.logger.log(
          "Shop services indexes removed:",
          shop.services.map((s) => `\n- (${s.id}) ${s.name}`),
        );
      }

      // Remove bundle indexes
      if (shop?.bundles?.length) {
        await this.searchIndexService.removeBundleIndexInBatch(shop.bundles);
        this.logger.log(
          "Shop bundles indexes removed:",
          shop.bundles.map((b) => `\n- (${b.id}) ${b.name}`),
        );
      }
    } catch (error) {
      this.logger.error(
        "An error occurred while attempting to cleanup shop resources:",
        error,
      );
    }
  }

  async afterRemove(event: RemoveEvent<Shop>): Promise<void> {
    try {
      await this.searchIndexService.removeShopIndex(event.databaseEntity);
      this.logger.log("Shop index removed:", event.databaseEntity);
    } catch (error) {
      this.logger.error("Error removing shop from Algolia:", error);
    }
  }
}
