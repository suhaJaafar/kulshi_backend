import {
  Connection,
  EntitySubscriberInterface,
  EventSubscriber,
  InsertEvent,
  RemoveEvent,
  UpdateEvent,
} from "typeorm";
import { Shop } from "../entities/shop.entity";
import { SearchIndexService } from "src/search/services/search-index.service";
import { UserRole } from "src/users/enums";
import { User } from "src/users/entities/user.entity";
import { Logger } from "@nestjs/common";

@EventSubscriber()
export class ShopSubscriber implements EntitySubscriberInterface<Shop> {
  private readonly logger = new Logger(ShopSubscriber.name);
  constructor(
    connection: Connection,
    private readonly searchIndexService: SearchIndexService,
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
    try {
      await this.searchIndexService.insertOrUpdateShopIndex(
        event.databaseEntity,
      );
      this.logger.log("Shop index updated");
    } catch (error) {
      this.logger.error("Error updating shop in Algolia:", error);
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
