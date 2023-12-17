import { Module } from "@nestjs/common";
import { OrdersService } from "./services/orders.service";
import { OrdersController } from "./controllers/orders.controller";
import { Order } from "./entities/order.entity";
import { TypeOrmModule } from "@nestjs/typeorm";
import { ServicesModule } from "src/services/services.module";
import { BundlesModule } from "src/bundles/bundles.module";
import { UsersModule } from "src/users/users.module";
import { ShopsModule } from "src/shops/shops.module";
import { OrderStatus } from "./entities/orderStatus.entity";
import { OrderStatusService } from "./services/orderStatus.service";

@Module({
  imports: [
    TypeOrmModule.forFeature([Order, OrderStatus]),
    ServicesModule,
    BundlesModule,
    UsersModule,
    ShopsModule,
    // OrderStatus
  ],
  controllers: [OrdersController],
  providers: [OrdersService, OrderStatusService],
  exports: [OrdersService, OrderStatusService],
})
export class OrdersModule {}
