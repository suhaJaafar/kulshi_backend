import {
  Connection,
  EntitySubscriberInterface,
  EventSubscriber,
  RemoveEvent,
} from 'typeorm';
import { User } from '../entities/user.entity';
import { Shop } from '../../shops/entities/shop.entity';
import { SearchIndexService } from '../../search/services/search-index.service';

@EventSubscriber()
export class UserSubscriber implements EntitySubscriberInterface<User> {
  constructor(
    connection: Connection,
    private readonly searchIndexService: SearchIndexService,
  ) {
    connection.subscribers.push(this);
  }

  listenTo(): typeof User {
    return User;
  }

  async beforeRemove(event: RemoveEvent<User>): Promise<void> {
    const userWithSHop = await event.manager.findOne(User, {
      where: { id: event.databaseEntity.id },
      relations: ['shop'],
      loadEagerRelations: false,
    });

    if (userWithSHop?.shop) {
      const shop = await event.manager.findOne(Shop, {
        where: { id: userWithSHop.shop.id },
        relations: ['services', 'bundles'],
        loadEagerRelations: false,
      });

      if (shop) {
        this.searchIndexService.removeShopIndex(shop);

        if (shop.services) {
          this.searchIndexService.removeServiceIndexInBatch(shop.services);
        }

        if (shop.bundles) {
          this.searchIndexService.removeBundleIndexInBatch(shop.bundles);
        }
      }
    }
  }
}
