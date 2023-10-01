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

@Module({
  imports: [ShopRequestsModule, BundlesModule, SearchModule],
  controllers: [
    AdminController,
    ShopRequestsAdminController,
    BundlesAdminController,
    SearchIndexController,
  ],
  providers: [AdminService, DbTransactionService],
})
export class AdminModule {}
