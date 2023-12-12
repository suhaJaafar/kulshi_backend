import { Module } from "@nestjs/common";
import { OrdersService } from "./orders.service";
import { OrdersController } from "./orders.controller";
import { Order } from "./entities/order.entity";
import { TypeOrmModule } from "@nestjs/typeorm";
import { ServicesModule } from "src/services/services.module";
import { BundlesModule } from "src/bundles/bundles.module";
import { UsersModule } from "src/users/users.module";
import { ShopsModule } from "src/shops/shops.module";

@Module({
  imports: [
    TypeOrmModule.forFeature([Order]),
    ServicesModule,
    BundlesModule,
    UsersModule,
    ShopsModule,
  ],
  controllers: [OrdersController],
  providers: [OrdersService],
  exports: [OrdersService],
})
export class OrdersModule {}
