import { Module } from '@nestjs/common';
import { BundlesService } from './bundles.service';
import { BundlesController } from './bundles.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Bundle } from './entities/bundle.entity';
import { DbTransactionService } from '../common/services/db-transaction';
import { ShopsModule } from '../shops/shops.module';
import { ServicesModule } from '../services/services.module';
import { ViewsModule } from 'src/views/views.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Bundle]),
    ShopsModule,
    ServicesModule,
    ViewsModule,
  ],
  controllers: [BundlesController],
  providers: [BundlesService, DbTransactionService],
  exports: [BundlesService],
})
export class BundlesModule {}
