import {
  Connection,
  EntitySubscriberInterface,
  EventSubscriber,
  InsertEvent,
  RemoveEvent,
  UpdateEvent,
} from "typeorm";
import { SearchIndexService } from "@app/services/search-index.service";
import { Logger } from "@nestjs/common";
import { Faq } from "@app/entities/faq.entity";

@EventSubscriber()
export class FAQsSubscriber implements EntitySubscriberInterface<Faq> {
  private readonly logger = new Logger(FAQsSubscriber.name);
  constructor(
    connection: Connection,
    private readonly searchIndexService: SearchIndexService,
  ) {
    connection.subscribers.push(this);
  }

  listenTo(): typeof Faq {
    return Faq;
  }

  async afterInsert(event: InsertEvent<Faq>): Promise<void> {
    try {
      await this.searchIndexService.insertOrUpdateFAQIndex(event.entity);
      this.logger.log(`FAQ index inserted: ${event.entity.id}`);
    } catch (error) {
      this.logger.error(`Error inserting FAQ into Algolia: ${error}`);
    }
  }

  async afterUpdate(event: UpdateEvent<Faq>): Promise<void> {
    // No changes to the entity, probably a relation update
    if (!event.databaseEntity?.id) return;
    try {
      await this.searchIndexService.insertOrUpdateFAQIndex(
        event.databaseEntity,
      );
      this.logger.log(`FAQ index updated: ${event.databaseEntity.id}`);
    } catch (error) {
      this.logger.error(`Error updating FAQ in Algolia: ${error}`);
    }
  }

  async afterRemove(event: RemoveEvent<Faq>): Promise<void> {
    // No changes to the entity, probably a relation update
    if (!event.databaseEntity?.id) return;
    try {
      await this.searchIndexService.removeFAQIndex(event.databaseEntity);
      this.logger.log(`FAQ index removed: ${event.databaseEntity}`);
    } catch (error) {
      this.logger.error(`Error removing FAQ from Algolia: ${error}`);
    }
  }
}
