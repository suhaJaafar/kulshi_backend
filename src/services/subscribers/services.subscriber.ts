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
    this.searchIndexService.insertOrUpdateServiceIndex(event.entity);
  }

  async afterUpdate(event: UpdateEvent<Service>): Promise<void> {
    this.searchIndexService.insertOrUpdateServiceIndex(event.databaseEntity);
  }

  async afterRemove(event: RemoveEvent<Service>): Promise<void> {
    this.searchIndexService.removeServiceIndex(event.databaseEntity);
  }
}
