import {
  Connection,
  EntitySubscriberInterface,
  EventSubscriber,
  InsertEvent,
  RemoveEvent,
  UpdateEvent,
} from 'typeorm';
import { Service } from '../entities/service.entity';
import { SearchIndexService } from '../../search/services/search-index.service';

// @Catch(QueryFailedError, EntityNotFoundError)
@EventSubscriber()
export class ServiceSubscriber implements EntitySubscriberInterface<Service> {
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
      console.log('Service inserted:', event.entity);
    } catch (error) {
      console.error('Error inserting service into Algolia:', error);
    }
  }

  async afterUpdate(event: UpdateEvent<Service>): Promise<void> {
    try {
      await this.searchIndexService.insertOrUpdateServiceIndex(
        event.databaseEntity,
      );
    } catch (error) {
      console.error('Error updating service in Algolia:', error);
    }
  }

  async afterRemove(event: RemoveEvent<Service>): Promise<void> {
    try {
      await this.searchIndexService.removeServiceIndex(event.databaseEntity);
      console.log('Service removed:', event.databaseEntity);
    } catch (error) {
      console.error('Error removing service from Algolia:', error);
    }
  }
}
