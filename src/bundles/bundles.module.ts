import { Module } from '@nestjs/common';
import { BundlesService } from './bundles.service';
import { BundlesController } from './bundles.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Bundle } from './entities/bundle.entity';
import { DbTransactionService } from 'src/common/services/db-transaction';

@Module({
  imports: [TypeOrmModule.forFeature([Bundle])],
  controllers: [BundlesController],
  providers: [BundlesService, DbTransactionService],
})
export class BundlesModule {}
