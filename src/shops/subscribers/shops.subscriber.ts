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
import { UserRole } from 'src/users/enums';
import { User } from 'src/users/entities/user.entity';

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
      await this.searchIndexService.insertOrUpdateShopIndex(
        event.databaseEntity,
      );
    } catch (error) {
      console.error('Error updating shop in Algolia:', error);
    }
  }

  async beforeRemove(event: RemoveEvent<Shop>): Promise<void> {
    try {
      const shop = await event.manager.findOne(Shop, {
        where: { id: event.databaseEntity.id },
        relations: ['services', 'bundles', 'user'],
        loadEagerRelations: false,
      });

      // Demote shop owner to user
      if (shop?.user) {
        if (shop.user.roles.includes(UserRole.SHOP)) {
          const updatedUser = shop.user;
          updatedUser.roles = updatedUser.roles.filter(
            (role) => role !== UserRole.SHOP,
          );
          await event.manager.save(User, updatedUser);
        }
      }

      // Cascading will automatically remove service and bundle indexes

      // Remove service indexes
      if (shop?.services) {
        this.searchIndexService.removeServiceIndexInBatch(shop.services);
      }

      // Remove bundle indexes
      if (shop?.bundles) {
        this.searchIndexService.removeBundleIndexInBatch(shop.bundles);
      }
    } catch (error) {
      console.error('An error occurred:', error);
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
