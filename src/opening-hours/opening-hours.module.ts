import { Module } from '@nestjs/common';
import { OpeningHoursService } from './opening-hours.service';
import { OpeningHoursController } from './opening-hours.controller';
import { OpeningHour } from './entities/opening-hour.entity';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Shop } from 'src/shops/entities/shop.entity';
import { User } from 'src/users/entities/user.entity';
import { DbTransactionService } from 'src/common/services/db-transaction';

@Module({
  imports: [TypeOrmModule.forFeature([Shop, OpeningHour, User])],
  controllers: [OpeningHoursController],
  providers: [OpeningHoursService, DbTransactionService],
})
export class OpeningHoursModule {}
