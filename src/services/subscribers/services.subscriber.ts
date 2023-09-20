import {
  EntitySubscriberInterface,
  EventSubscriber,
  InsertEvent,
  UpdateEvent,
  RemoveEvent,
  Connection,
} from 'typeorm';
import { SearchService } from '../../search/search.service';
import { Service } from '../entities/service.entity';

// @Catch(QueryFailedError, EntityNotFoundError)
@EventSubscriber()
export class ServiceSubscriber implements EntitySubscriberInterface<Service> {
  constructor(
    connection: Connection,
    private readonly searchService: SearchService,
  ) {
    connection.subscribers.push(this);
  }

  listenTo(): typeof Service {
    return Service;
  }

  async afterInsert(event: InsertEvent<Service>): Promise<void> {
    try {
      console.log('Service inserted:', event.entity);
      await this.searchService.insertOrUpdateServiceIndex(event.entity);
    } catch (error) {
      console.error('Error inserting service into Algolia:', error);
    }
  }

  async afterUpdate(event: UpdateEvent<Service>): Promise<void> {
    try {
      await this.searchService.insertOrUpdateServiceIndex(event.databaseEntity);
    } catch (error) {
      console.error('Error updating service in Algolia:', error);
    }
  }

  async afterRemove(event: RemoveEvent<Service>): Promise<void> {
    try {
      console.log('Service removed:', event.databaseEntity);
      await this.searchService.removeServiceIndex(event.databaseEntity);
    } catch (error) {
      console.error('Error removing service from Algolia:', error);
    }
  }
}
