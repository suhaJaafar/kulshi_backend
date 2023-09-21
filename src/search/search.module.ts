import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { SearchProvider } from './search.provider';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Shop } from 'src/shops/entities/shop.entity';
import { ShopSubscriber } from 'src/shops/subscribers/shops.subscriber';
import { Service } from 'src/services/entities/service.entity';
import { ServiceSubscriber } from 'src/services/subscribers/services.subscriber';
import { Bundle } from 'src/bundles/entities/bundle.entity';
import { BundleSubscriber } from 'src/bundles/subscribers/bundles.subscriber';
import { SearchIndexService } from './services/search-index.service';
import { SearchIndexController } from './controllers/search-index.controller';
import { SearchService } from './services/search.service';
import { SearchController } from './controllers/search.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Shop, Service, Bundle]), ConfigModule],
  providers: [
    ConfigService,
    SearchProvider,
    SearchService,
    ShopSubscriber,
    ServiceSubscriber,
    BundleSubscriber,
    SearchIndexService,
  ],
  exports: [SearchProvider, SearchService, SearchIndexService],
  controllers: [SearchController, SearchIndexController],
})
export class SearchModule {}
