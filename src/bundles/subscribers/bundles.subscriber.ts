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
    try {
      await this.searchIndexService.insertOrUpdateBundleIndex(event.entity);
      console.log('Bundle inserted:', event.entity);
    } catch (error) {
      console.error('Error inserting bundle into Algolia:', error);
    }
  }

  async afterUpdate(event: UpdateEvent<Bundle>): Promise<void> {
    try {
      await this.searchIndexService.insertOrUpdateBundleIndex(
        event.databaseEntity,
      );
    } catch (error) {
      console.error('Error updating bundle in Algolia:', error);
    }
  }

  async afterRemove(event: RemoveEvent<Bundle>): Promise<void> {
    try {
      await this.searchIndexService.removeBundleIndex(event.databaseEntity);
      console.log('Bundle removed:', event.databaseEntity);
    } catch (error) {
      console.error('Error removing bundle from Algolia:', error);
    }
  }
}
