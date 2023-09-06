import { Module } from '@nestjs/common';
import { SearchService } from './search.service';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { SearchProvider } from './search.provider';
import { SearchController } from './search.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Shop } from 'src/shops/entities/shop.entity';
import { ShopSubscriber } from 'src/shops/subscribers/shops.subscriber';
import { Service } from 'src/services/entities/service.entity';
import { ServiceSubscriber } from 'src/services/subscribers/services.subscriber';
import { Bundle } from 'src/bundles/entities/bundle.entity';
import { BundleSubscriber } from 'src/bundles/subscribers/bundles.subscriber';
import { SearchIndexController } from './search-index.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Shop, Service, Bundle]), ConfigModule],
  providers: [
    ConfigService,
    SearchProvider,
    SearchService,
    ShopSubscriber,
    ServiceSubscriber,
    BundleSubscriber,
  ],
  exports: [SearchProvider, SearchService],
  controllers: [SearchController, SearchIndexController],
})
export class SearchModule {}
