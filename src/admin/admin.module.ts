import { Module } from "@nestjs/common";
import { AdminService } from "@app/services/admin.service";
import { DbTransactionService } from "@app/services/db-transaction.service";
import { AdminController } from "./controllers/admin.controller";
import { ShopRequestsModule } from "../shop-requests/shop-requests.module";
import { ShopRequestsAdminController } from "./controllers/shop-requests-admin.controller";
import { BundlesAdminController } from "./controllers/bundles-admin.controller";
import { BundlesModule } from "../bundles/bundles.module";
import { SearchModule } from "../search/search.module";
import { SearchIndexController } from "./controllers/search-index.controller";
import { ShopsAdminController } from "./controllers/shops-admin.controller";
import { ShopsModule } from "../shops/shops.module";
import { BannersAdminController } from "./controllers/banners-admin/banners-admin.controller";
import { BannersModule } from "../banners/banners.module";

@Module({
  imports: [
    ShopRequestsModule,
    BundlesModule,
    SearchModule,
    ShopsModule,
    BannersModule,
  ],
  controllers: [
    AdminController,
    ShopRequestsAdminController,
    BundlesAdminController,
    SearchIndexController,
    ShopsAdminController,
    BannersAdminController,
  ],
  providers: [AdminService, DbTransactionService],
})
export class AdminModule {}
