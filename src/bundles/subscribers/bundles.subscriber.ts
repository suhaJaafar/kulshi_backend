import {
  Connection,
  EntitySubscriberInterface,
  EventSubscriber,
  InsertEvent,
  RemoveEvent,
  UpdateEvent,
} from "typeorm";
import { Bundle } from "@app/entities/bundle.entity";
import { SearchIndexService } from "@app/services/search-index.service";
import { Logger } from "@nestjs/common";
import { KulGeolocation } from "@app/entities/kul-geolocation.entity";
import { Shop } from "@app/entities/shop.entity";

@EventSubscriber()
export class BundleSubscriber implements EntitySubscriberInterface<Bundle> {
  private readonly logger = new Logger(BundleSubscriber.name);
  constructor(
    connection: Connection,
    private readonly searchIndexService: SearchIndexService,
  ) {
    connection.subscribers.push(this);
  }

  listenTo(): typeof Bundle {
    return Bundle;
  }

  async afterInserte(event: InsertEvent<Bundle>): Promise<void> {
    try {
      const location = await this.getShopLocation(event);
      await this.searchIndexService.insertOrUpdateBundleIndex(
        event.entity,
        location,
      );
      this.logger.log("Bundle index inserted:", JSON.stringify(event.entity));
    } catch (error) {
      this.logger.error("Error inserting Bundle into Algolia:", error);
    }
  }
  async afterUpdate(event: UpdateEvent<Bundle>): Promise<void> {
    try {
      const location = await this.getShopLocation(event);
      await this.searchIndexService.insertOrUpdateBundleIndex(
        event.databaseEntity,
        location,
      );
      this.logger.log(
        "Bundle index updated:",
        JSON.stringify(event.databaseEntity),
      );
    } catch (error) {
      this.logger.error("Error updating Bundle in Algolia:", error);
    }
  }

  async afterRemove(event: RemoveEvent<Bundle>): Promise<void> {
    try {
      await this.searchIndexService.removeBundleIndex(event.databaseEntity);
      this.logger.log(
        "Bundle index removed:",
        JSON.stringify(event.databaseEntity),
      );
    } catch (error) {
      this.logger.error("Error removing bundle from Algolia:", error);
    }
  }

  private async getShopLocation(
    event: InsertEvent<Bundle> | UpdateEvent<Bundle>,
  ): Promise<KulGeolocation | undefined> {
    if (!event.entity?.shopId) return undefined;

    const shop = await event.queryRunner.manager.findOne(Shop, {
      loadEagerRelations: false,
      where: { id: event.entity.shopId },
      select: {
        location: {
          point: true as any,
        },
      },
      relations: {
        location: true,
      },
    });
    this.logger.log(shop,"shop in bundle");
    return shop?.location ?? undefined;
  }
}
