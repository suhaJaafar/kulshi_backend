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

  async afterInsert(event: InsertEvent<Bundle>): Promise<void> {
    try {
      await this.searchIndexService.insertOrUpdateBundleIndex(event.entity);
      this.logger.log("Bundle index inserted");
    } catch (error) {
      this.logger.error(`Error inserting bundle into Algolia: ${error}`);
    }
  }

  async afterUpdate(event: UpdateEvent<Bundle>): Promise<void> {
    // No changes to the entity, probably a relation update
    if (!event.databaseEntity?.id) return;
    try {
      await this.searchIndexService.insertOrUpdateBundleIndex(
        event.databaseEntity,
      );
      this.logger.log(`Bundle index updated: ${event.databaseEntity.id}`);
    } catch (error) {
      this.logger.error(`Error updating bundle in Algolia: ${error}`);
    }
  }

  async afterRemove(event: RemoveEvent<Bundle>): Promise<void> {
    // No changes to the entity, probably a relation update
    if (!event.databaseEntity?.id) return;
    try {
      await this.searchIndexService.removeBundleIndex(event.databaseEntity);
      this.logger.log(`Bundle index removed: ${event.databaseEntity.id}`);
    } catch (error) {
      this.logger.error(`Error removing bundle from Algolia: ${error}`);
    }
  }
}
