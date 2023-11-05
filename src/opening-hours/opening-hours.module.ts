import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { OpeningHoursService } from "@app/services/opening-hours.service";
import { OpeningHour } from "@app/entities/opening-hour.entity";
import { DbTransactionService } from "@app/services/db-transaction.service";
import { OpeningHoursController } from "./controllers/opening-hours.controller";
import { UsersModule } from "../users/users.module";
import { ShopsModule } from "../shops/shops.module";

@Module({
  imports: [TypeOrmModule.forFeature([OpeningHour]), UsersModule, ShopsModule],
  controllers: [OpeningHoursController],
  providers: [OpeningHoursService, DbTransactionService],
})
export class OpeningHoursModule {}
