import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { ShopRequestsService } from "@app/services/shop-requests.service";
import { ShopRequest } from "@app/entities/shop-request.entity";
import { DbTransactionService } from "@app/services/db-transaction.service";
import { UsersModule } from "../users/users.module";
import { ShopRequestsController } from "./controllers/shop-requests.controller";
import { NotifyModule } from "../notify/notify.module";

@Module({
  imports: [TypeOrmModule.forFeature([ShopRequest]), UsersModule, NotifyModule],
  controllers: [ShopRequestsController],
  providers: [ShopRequestsService, DbTransactionService],
  exports: [ShopRequestsService],
})
export class ShopRequestsModule {}
