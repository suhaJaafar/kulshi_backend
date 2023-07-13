import { Module } from '@nestjs/common';
import { OpeningHoursService } from './opening-hours.service';
import { OpeningHoursController } from './opening-hours.controller';
import { OpeningHour } from './entities/opening-hour.entity';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Shop } from 'src/shops/entities/shop.entity';
import { User } from 'src/users/entities/user.entity';
import { DbTransactionService } from 'src/common/services/db-transaction';
import { UsersModule } from 'src/users/users.module';
import { ShopsModule } from 'src/shops/shops.module';
import { IamModule } from 'src/iam/iam.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([OpeningHour]),
    UsersModule,
    ShopsModule,
    IamModule,
  ],
  controllers: [OpeningHoursController],
  providers: [OpeningHoursService, DbTransactionService],
})
export class OpeningHoursModule {}
