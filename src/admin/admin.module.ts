import { Module } from '@nestjs/common';
import { AdminController } from './controllers/admin.controller';
import { AdminService } from './admin.service';
import { ShopRequestsModule } from '../shop-request/shop-requests.module';
import { ShopRequestsAdminController } from './controllers/shop-requests-admin.controller';
import { BundlesAdminController } from './controllers/bundles-admin.controller';
import { BundlesModule } from '../bundles/bundles.module';
import { SearchModule } from '../search/search.module';
import { SearchIndexController } from './controllers/search-index.controller';
import { DbTransactionService } from '../common/services/db-transaction';
import { ShopsAdminController } from './controllers/shops-admin.controller';
import { ShopsModule } from '../shops/shops.module';

@Module({
  imports: [ShopRequestsModule, BundlesModule, SearchModule, ShopsModule],
  controllers: [
    AdminController,
    ShopRequestsAdminController,
    BundlesAdminController,
    SearchIndexController,
    ShopsAdminController,
  ],
  providers: [AdminService, DbTransactionService],
})
export class AdminModule {}
