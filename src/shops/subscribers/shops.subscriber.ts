import {
  Connection,
  EntitySubscriberInterface,
  EventSubscriber,
  InsertEvent,
  RemoveEvent,
  UpdateEvent,
} from 'typeorm';
import { Shop } from '../entities/shop.entity';
import { SearchIndexService } from 'src/search/services/search-index.service';


@EventSubscriber()
export class ShopSubscriber implements EntitySubscriberInterface<Shop> {
  constructor(
    connection: Connection,
    private readonly searchIndexService: SearchIndexService,
  ) {
    connection.subscribers.push(this);
  }

  listenTo(): typeof Shop {
    return Shop;
  }

  async afterInsert(event: InsertEvent<Shop>): Promise<void> {
    try {
      await this.searchIndexService.insertOrUpdateShopIndex(event.entity);
      console.log('Shop inserted:', event.entity);
    } catch (error) {
      console.error('Error inserting shop into Algolia:', error);
    }
  }

  async afterUpdate(event: UpdateEvent<Shop>): Promise<void> {
    try {
      await this.searchIndexService.insertOrUpdateShopIndex(event.databaseEntity);
    } catch (error) {
      console.error('Error updating shop in Algolia:', error);

    }
  }

  async afterRemove(event: RemoveEvent<Shop>): Promise<void> {
    try {
      await this.searchIndexService.removeShopIndex(event.databaseEntity);
      console.log('Shop removed:', event.databaseEntity);
    } catch (error) {
      console.error('Error removing shop from Algolia:', error);
    }

  }
}
