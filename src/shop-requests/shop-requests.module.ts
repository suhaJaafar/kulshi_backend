import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { ShopRequestsService } from "@app/services/shop-requests.service";
import { ShopRequest } from "@app/entities/shop-request.entity";
import { DbTransactionService } from "@app/services/db-transaction.service";
import { UsersModule } from "../users/users.module";
import { ShopRequestsController } from "./controllers/shop-requests.controller";
import { MessagingModule } from "../messaging/messaging.module";
import { ShopRequestsNotificationService } from "@app/services/shop-requests-notification.service";
import { ConfigModule } from "@nestjs/config";

@Module({
  imports: [
    TypeOrmModule.forFeature([ShopRequest]),
    UsersModule,
    MessagingModule,
    ConfigModule,
  ],
  controllers: [ShopRequestsController],
  providers: [
    ShopRequestsService,
    DbTransactionService,
    ShopRequestsNotificationService,
  ],
  exports: [ShopRequestsService],
})
export class ShopRequestsModule {}
