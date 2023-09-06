import { Module } from '@nestjs/common';
import { BundlesService } from './bundles.service';
import { BundlesController } from './bundles.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Bundle } from './entities/bundle.entity';
import { DbTransactionService } from '../common/services/db-transaction';
import { UnitsModule } from '../units/units.module';
import { ShopsModule } from '../shops/shops.module';

@Module({
  imports: [TypeOrmModule.forFeature([Bundle]), UnitsModule, ShopsModule],
  controllers: [BundlesController],
  providers: [BundlesService, DbTransactionService],
})
export class BundlesModule {}
