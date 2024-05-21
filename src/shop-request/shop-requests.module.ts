import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { UsersModule } from "../users/users.module";
import { ShopRequest } from "@app/entities/shop-request.entity";
import { ShopRequestsController } from "src/shop-requests/controllers/shop-requests.controller";
import { DbTransactionService } from "@app/services/db-transaction.service";
import { ShopRequestsService } from "@app/services/shop-requests.service";
import { ConfigModule } from "@nestjs/config";

@Module({
  imports: [TypeOrmModule.forFeature([ShopRequest]), UsersModule, ConfigModule],
  controllers: [ShopRequestsController],
  providers: [ShopRequestsService, DbTransactionService],
  exports: [ShopRequestsService],
})
export class ShopRequestsModule {}
