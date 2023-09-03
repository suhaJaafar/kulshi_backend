import {
  Connection,
  EntitySubscriberInterface,
  EventSubscriber,
  InsertEvent,
  RemoveEvent,
  UpdateEvent,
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
    this.searchService.insertOrUpdateServiceIndex(event.entity);
  }

  async afterUpdate(event: UpdateEvent<Service>): Promise<void> {
    this.searchService.insertOrUpdateServiceIndex(event.databaseEntity);
  }

  async afterRemove(event: RemoveEvent<Service>): Promise<void> {
    this.searchService.removeServiceIndex(event.databaseEntity);
  }
}
