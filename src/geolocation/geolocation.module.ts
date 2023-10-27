import { Module } from "@nestjs/common";
import { GeolocationService } from "@app/services/geolocation.service";
import { TypeOrmModule } from "@nestjs/typeorm";
import { KulGeolocation } from "@app/entities/kul-geolocation.entity";
import { Shop } from "@app/entities/shop.entity";
import { User } from "@app/entities/user.entity";
import { DbTransactionService } from "@app/services/db-transaction.service";
import { GeolocationController } from "./controllers/geolocation.controller";
import { ShopsModule } from "../shops/shops.module";
import { UsersModule } from "../users/users.module";

@Module({
  imports: [
    TypeOrmModule.forFeature([KulGeolocation, Shop, User]),
    ShopsModule,
    UsersModule,
  ],
  controllers: [GeolocationController],
  providers: [GeolocationService, DbTransactionService],
})
export class GeolocationModule {}
