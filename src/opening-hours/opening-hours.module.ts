import { Module } from '@nestjs/common';
import { OpeningHoursService } from './opening-hours.service';
import { OpeningHoursController } from './opening-hours.controller';
import { OpeningHour } from './entities/opening-hour.entity';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DbTransactionService } from '../common/services/db-transaction';
import { UsersModule } from '../users/users.module';
import { ShopsModule } from '../shops/shops.module';

@Module({
  imports: [TypeOrmModule.forFeature([OpeningHour]), UsersModule, ShopsModule],
  controllers: [OpeningHoursController],
  providers: [OpeningHoursService, DbTransactionService],
})
export class OpeningHoursModule {}
