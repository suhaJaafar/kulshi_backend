import {
  EntitySubscriberInterface,
  EventSubscriber,
  InsertEvent,
  UpdateEvent,
  RemoveEvent,
  Connection,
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
    try {
      console.log('Bundle inserted:', event.entity);
      await this.searchService.insertOrUpdateBundleIndex(event.entity);
    } catch (error) {
      console.error('Error inserting bundle into Algolia:', error);
    }
  }

  async afterUpdate(event: UpdateEvent<Bundle>): Promise<void> {
    try {
      await this.searchService.insertOrUpdateBundleIndex(event.databaseEntity);
    } catch (error) {
      console.error('Error updating bundle in Algolia:', error);
    }
  }

  async afterRemove(event: RemoveEvent<Bundle>): Promise<void> {
    try {
      console.log('Bundle removed:', event.databaseEntity);
      await this.searchService.removeBundleIndex(event.databaseEntity);
    } catch (error) {
      console.error('Error removing bundle from Algolia:', error);
    }
  }
}
