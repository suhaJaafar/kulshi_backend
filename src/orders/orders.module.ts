import { Module } from "@nestjs/common";
import { OrdersService } from "./orders.service";
import { OrdersController } from "./orders.controller";
import { Order } from "./entities/order.entity";
import { TypeOrmModule } from "@nestjs/typeorm";
import { DbTransactionService } from "@app/services/db-transaction.service";
import { CloudinaryModule } from "@app/vendors/cloudinary";
import { UsersService } from "@app/services/users.service";
import { User } from "@app/entities/user.entity";
import { ServicesModule } from "src/services/services.module";
import { BundlesModule } from "src/bundles/bundles.module";

@Module({
  imports: [TypeOrmModule.forFeature([Order, User]), CloudinaryModule, ServicesModule, BundlesModule],
  controllers: [OrdersController],
  providers: [OrdersService, DbTransactionService, UsersService],
  exports: [OrdersService],
})
export class OrdersModule {}
