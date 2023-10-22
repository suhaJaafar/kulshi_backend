import { Module } from "@nestjs/common";
import { GeolocationService } from "./geolocation.service";
import { GeolocationController } from "./geolocation.controller";
import { TypeOrmModule } from "@nestjs/typeorm";
import { KulGeolocation } from "./entities/kul-geolocation.entity";
import { Shop } from "src/shops/entities/shop.entity";
import { User } from "src/users/entities/user.entity";
import { ShopsModule } from "../shops/shops.module";
import { UsersModule } from "../users/users.module";
import { DbTransactionService } from "../common/services/db-transaction";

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
