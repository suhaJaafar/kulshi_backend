import {
  Connection,
  EntitySubscriberInterface,
  EventSubscriber,
  InsertEvent,
  RemoveEvent,
  UpdateEvent,
} from 'typeorm';
import { Shop } from '../entities/shop.entity';
import { UserRole } from '../../users/enums';
import { User } from '../../users/entities/user.entity';
import { SearchIndexService } from '../../search/services/search-index.service';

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
    this.searchIndexService.insertOrUpdateShopIndex(event.entity);
  }

  async afterUpdate(event: UpdateEvent<Shop>): Promise<void> {
    this.searchIndexService.insertOrUpdateShopIndex(event.databaseEntity);
  }

  async beforeRemove(event: RemoveEvent<Shop>): Promise<void> {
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
  }

  async afterRemove(event: RemoveEvent<Shop>): Promise<void> {
    // Remove shop index
    await this.searchIndexService.removeShopIndex(event.databaseEntity);
  }
}
