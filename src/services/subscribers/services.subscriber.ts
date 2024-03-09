import {
  Connection,
  EntitySubscriberInterface,
  EventSubscriber,
  InsertEvent,
  RemoveEvent,
  UpdateEvent,
} from "typeorm";
import { Logger } from "@nestjs/common";
import { Service } from "@app/entities/service.entity";
import { SearchIndexService } from "@app/services/search-index.service";

@EventSubscriber()
export class ServiceSubscriber implements EntitySubscriberInterface<Service> {
  private readonly logger = new Logger(ServiceSubscriber.name);
  constructor(
    connection: Connection,
    private readonly searchIndexService: SearchIndexService,
  ) {
    connection.subscribers.push(this);
  }

  listenTo(): typeof Service {
    return Service;
  }

  async afterInsert(event: InsertEvent<Service>): Promise<void> {
    try {
      await this.searchIndexService.insertOrUpdateServiceIndex(event.entity);
      this.logger.log("Service index inserted");
    } catch (error) {
      this.logger.error(`Error inserting service into Algolia: ${error}`);
    }
  }

  async afterUpdate(event: UpdateEvent<Service>): Promise<void> {
    // No changes to the entity, probably a relation update
    if (!event.databaseEntity?.id) return;
    try {
      await this.searchIndexService.insertOrUpdateServiceIndex(
        event.databaseEntity,
      );
      this.logger.log(`Service index updated: ${event.databaseEntity.id}`);
    } catch (error) {
      this.logger.error(`Error updating service in Algolia: ${error}`);
    }
  }

  async afterRemove(event: RemoveEvent<Service>): Promise<void> {
    // No changes to the entity, probably a relation update
    if (!event.databaseEntity?.id) return;
    try {
      await this.searchIndexService.removeServiceIndex(event.databaseEntity);
      this.logger.log(`Service index removed: ${event.databaseEntity?.id}`);
    } catch (error) {
      this.logger.error(`Error removing service from Algolia: ${error}`);
    }
  }
}
