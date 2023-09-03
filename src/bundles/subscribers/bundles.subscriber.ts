import {
  Connection,
  EntitySubscriberInterface,
  EventSubscriber,
  InsertEvent,
  RemoveEvent,
  UpdateEvent,
} from 'typeorm';
import { SearchService } from '../../search/search.service';
import { Bundle } from '../entities/bundle.entity';

// @Catch(QueryFailedError, EntityNotFoundError)
@EventSubscriber()
export class BundleSubscriber implements EntitySubscriberInterface<Bundle> {
  constructor(
    connection: Connection,
    private readonly searchService: SearchService,
  ) {
    connection.subscribers.push(this);
  }

  listenTo(): typeof Bundle {
    return Bundle;
  }

  async afterInsert(event: InsertEvent<Bundle>): Promise<void> {
    this.searchService.insertOrUpdateBundleIndex(event.entity);
  }

  async afterUpdate(event: UpdateEvent<Bundle>): Promise<void> {
    this.searchService.insertOrUpdateBundleIndex(event.databaseEntity);
  }

  async afterRemove(event: RemoveEvent<Bundle>): Promise<void> {
    this.searchService.removeBundleIndex(event.databaseEntity);
  }
}
