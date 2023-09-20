import {
  EntitySubscriberInterface,
  EventSubscriber,
  InsertEvent,
  UpdateEvent,
  RemoveEvent,
  Connection,
} from 'typeorm';
import { Shop } from '../entities/shop.entity';
import { SearchService } from '../../search/search.service';

// @Catch(QueryFailedError, EntityNotFoundError)
@EventSubscriber()
export class ShopSubscriber implements EntitySubscriberInterface<Shop> {
  constructor(
    connection: Connection,
    private readonly searchService: SearchService,
  ) {
    connection.subscribers.push(this);
  }

  listenTo(): typeof Shop {
    return Shop;
  }

  async afterInsert(event: InsertEvent<Shop>): Promise<void> {
    try {
      console.log('Shop inserted:', event.entity);
      await this.searchService.insertOrUpdateShopIndex(event.entity);
    } catch (error) {
      console.error('Error inserting shop into Algolia:', error);
    }
  }

  async afterUpdate(event: UpdateEvent<Shop>): Promise<void> {
    try {
      await this.searchService.insertOrUpdateShopIndex(event.databaseEntity);
    } catch (error) {
      console.error('Error updating shop in Algolia:', error);
    }
  }

  async afterRemove(event: RemoveEvent<Shop>): Promise<void> {
    try {
      console.log('Shop removed:', event.databaseEntity);
      await this.searchService.removeShopIndex(event.databaseEntity);
    } catch (error) {
      console.error('Error removing shop from Algolia:', error);
    }
  }
}
