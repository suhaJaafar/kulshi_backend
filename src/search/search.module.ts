import { Module } from "@nestjs/common";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Shop } from "@app/entities/shop.entity";
import { Service } from "@app/entities/service.entity";
import { Bundle } from "@app/entities/bundle.entity";
import { SearchIndexService } from "@app/services/search-index.service";
import { AlgoliaModule } from "@app/vendors/algolia";
import { SearchService } from "@app/services/search.service";
import { ShopSubscriber } from "src/shops/subscribers/shops.subscriber";
import { ServiceSubscriber } from "src/services/subscribers/services.subscriber";
import { BundleSubscriber } from "src/bundles/subscribers/bundles.subscriber";
import { ShopsModule } from "src/shops/shops.module";
import { ServicesModule } from "src/services/services.module";
import { BundlesModule } from "src/bundles/bundles.module";
import { SearchController } from "./controllers/search.controller";

@Module({
  imports: [
    TypeOrmModule.forFeature([Shop, Service, Bundle]),
    ConfigModule,
    AlgoliaModule,
    ShopsModule,
    ServicesModule,
    BundlesModule,
  ],
  providers: [
    ConfigService,
    SearchService,
    ShopSubscriber,
    ServiceSubscriber,
    BundleSubscriber,
    SearchIndexService,
  ],
  exports: [SearchService, SearchIndexService],
  controllers: [SearchController],
})
export class SearchModule {}
