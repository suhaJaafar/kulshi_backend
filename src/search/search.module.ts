import { Module } from "@nestjs/common";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Shop } from "@app/entities/shop.entity";
import { Service } from "@app/entities/service.entity";
import { Bundle } from "@app/entities/bundle.entity";
import { SearchIndexService } from "@app/services/search-index.service";
import { AlgoliaModule } from "@app/vendors/algolia";
import { SearchService } from "@app/services/search.service";
import { ShopsModule } from "src/shops/shops.module";
import { ServicesModule } from "src/services/services.module";
import { BundlesModule } from "src/bundles/bundles.module";
import { SearchController } from "./controllers/search.controller";
import { ShopSubscriber } from "../shops/subscribers/shops.subscriber";
import { BundleSubscriber } from "../bundles/subscribers/bundles.subscriber";
import { ServiceSubscriber } from "../services/subscribers/services.subscriber";
import { UserSubscriber } from "../users/subscribers/users.subscriber";
import { User } from "@app/entities/user.entity";

@Module({
  imports: [
    TypeOrmModule.forFeature([Shop, Service, Bundle, User]),
    ConfigModule,
    AlgoliaModule,
    ShopsModule,
    ServicesModule,
    BundlesModule,
  ],
  providers: [
    ConfigService,
    SearchService,
    SearchIndexService,
    ShopSubscriber,
    BundleSubscriber,
    ServiceSubscriber,
    UserSubscriber,
  ],
  exports: [SearchService, SearchIndexService],
  controllers: [SearchController],
})
export class SearchModule {}
