import { Module } from "@nestjs/common";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Shop } from "src/shops/entities/shop.entity";
import { ShopSubscriber } from "src/shops/subscribers/shops.subscriber";
import { Service } from "src/services/entities/service.entity";
import { ServiceSubscriber } from "src/services/subscribers/services.subscriber";
import { Bundle } from "src/bundles/entities/bundle.entity";
import { BundleSubscriber } from "src/bundles/subscribers/bundles.subscriber";
import { SearchIndexService } from "./services/search-index.service";
import { SearchService } from "./services/search.service";
import { SearchController } from "./search.controller";
import { AlgoliaModule } from "../external-vendors/algolia/algolia.module";
import { ShopsModule } from "../shops/shops.module";
import { ServicesModule } from "../services/services.module";
import { BundlesModule } from "../bundles/bundles.module";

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
