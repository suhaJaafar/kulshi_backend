import {
  EntitySubscriberInterface,
  EventSubscriber,
  InsertEvent,
  UpdateEvent,
  RemoveEvent,
  Connection,
  QueryFailedError,
  EntityNotFoundError,
} from 'typeorm';
import { Shop } from '../entities/shop.entity';
import { SearchService } from '../../search/search.service';
import { Catch } from '@nestjs/common';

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
    console.log('Shop inserted:', event.entity);
    this.searchService.insertOrUpdateShopIndex(event.entity);
  }

  async afterUpdate(event: UpdateEvent<Shop>): Promise<void> {
    this.searchService.insertOrUpdateShopIndex(event.databaseEntity);
  }

  async afterRemove(event: RemoveEvent<Shop>): Promise<void> {
    console.log('Shop removed:', event.databaseEntity);
    this.searchService.removeShopIndex(event.databaseEntity);
  }
}
