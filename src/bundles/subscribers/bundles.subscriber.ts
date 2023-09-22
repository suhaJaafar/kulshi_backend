import {
  Connection,
  EntitySubscriberInterface,
  EventSubscriber,
  InsertEvent,
  RemoveEvent,
  UpdateEvent,
} from 'typeorm';
import { Bundle } from '../entities/bundle.entity';
import { SearchIndexService } from '../../search/services/search-index.service';

// @Catch(QueryFailedError, EntityNotFoundError)
@EventSubscriber()
export class BundleSubscriber implements EntitySubscriberInterface<Bundle> {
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
    this.searchIndexService.insertOrUpdateBundleIndex(event.entity);
  }

  async afterUpdate(event: UpdateEvent<Bundle>): Promise<void> {
    this.searchIndexService.insertOrUpdateBundleIndex(event.databaseEntity);
  }

  async afterRemove(event: RemoveEvent<Bundle>): Promise<void> {
    this.searchIndexService.removeBundleIndex(event.databaseEntity);
  }
}
