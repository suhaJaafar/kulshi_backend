import { Module } from "@nestjs/common";
import { OrdersService } from "./orders.service";
import { OrdersController } from "./orders.controller";
import { Order } from "./entities/order.entity";
import { TypeOrmModule } from "@nestjs/typeorm";
import { DbTransactionService } from "@app/services/db-transaction.service";
import { CloudinaryModule } from "@app/vendors/cloudinary";

@Module({
  imports: [TypeOrmModule.forFeature([Order]), CloudinaryModule],
  controllers: [OrdersController],
  providers: [OrdersService, DbTransactionService],
  exports: [OrdersService],
})
export class OrdersModule {}
