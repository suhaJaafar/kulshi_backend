import { Module } from '@nestjs/common';
import { PopularityService } from './popularity.service';
import { PopularityController } from './popularity.controller';
import { Popularity } from './entities/popularity.entity';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DbTransactionService } from 'src/common/services/db-transaction';

@Module({
  imports: [TypeOrmModule.forFeature([Popularity])],
  controllers: [PopularityController],
  providers: [PopularityService, DbTransactionService],
  exports: [PopularityService],
})
export class PopularityModule {}
