import { Module } from '@nestjs/common';
import { BundlesService } from './bundles.service';
import { BundlesController } from './controllers/bundles.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Bundle } from './entities/bundle.entity';
import { DbTransactionService } from '../common/services/db-transaction';
import { ShopsModule } from '../shops/shops.module';
import { BundlesAdminController } from './controllers/bundles-admin.controller';
import { ServicesModule } from '../services/services.module';

@Module({
  imports: [TypeOrmModule.forFeature([Bundle]), ShopsModule, ServicesModule],
  controllers: [BundlesController, BundlesAdminController],
  providers: [BundlesService, DbTransactionService],
})
export class BundlesModule {}
