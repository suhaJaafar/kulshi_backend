import {
  Connection,
  EntitySubscriberInterface,
  EventSubscriber,
  RemoveEvent,
} from 'typeorm';
import { User } from '../entities/user.entity';
import { Shop } from '../../shops/entities/shop.entity';
import { SearchIndexService } from '../../search/services/search-index.service';
import { Logger } from '@nestjs/common';

@EventSubscriber()
export class UserSubscriber implements EntitySubscriberInterface<User> {
  private readonly logger = new Logger(UserSubscriber.name);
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
        await this.searchIndexService.removeShopIndex(shop);
        this.logger.log('Shop index removed:', `(${shop.id}) ${shop.name}`);

        if (shop.services) {
          await this.searchIndexService.removeServiceIndexInBatch(
            shop.services,
          );
          this.logger.log(
            'Shop services indexes removed:',
            shop.services.map((s) => `\n- (${s.id}) ${s.name}`),
          );
        }

        if (shop.bundles) {
          await this.searchIndexService.removeBundleIndexInBatch(shop.bundles);
          this.logger.log(
            'Shop bundles indexes removed:',
            shop.bundles.map((b) => `\n- (${b.id}) ${b.name}`),
          );
        }
      }
    }
  }
}
