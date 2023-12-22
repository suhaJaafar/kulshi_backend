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
import { DbTransactionService } from "@app/services/db-transaction.service";
import { OrderStatusController } from "./controllers/order-status.controller";

@Module({
  imports: [
    TypeOrmModule.forFeature([Order, OrderStatus]),
    ServicesModule,
    BundlesModule,
    UsersModule,
    ShopsModule,
  ],
  controllers: [OrdersController, OrderStatusController],
  providers: [OrdersService, OrderStatusService, DbTransactionService],
  exports: [OrdersService, OrderStatusService],
})
export class OrdersModule {}
