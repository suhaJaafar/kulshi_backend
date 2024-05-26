import { forwardRef, Module } from "@nestjs/common";
import { OrdersService } from "./services/orders.service";
import { OrdersController } from "./controllers/orders.controller";
import { Order } from "./entities/order.entity";
import { TypeOrmModule } from "@nestjs/typeorm";
import { OrderStatus } from "./entities/orderStatus.entity";
import { OrderStatusService } from "./services/orderStatus.service";
import { DbTransactionService } from "@app/services/db-transaction.service";
import { EventsModule } from "src/events/events.module";
import { Shop } from "@app/entities/shop.entity";

@Module({
  imports: [
    TypeOrmModule.forFeature([Order, OrderStatus, Shop]),
    forwardRef(() => EventsModule),
  ],
  controllers: [OrdersController],
  providers: [OrdersService, OrderStatusService, DbTransactionService],
  exports: [OrdersService, OrderStatusService],
})
export class OrdersModule {}
