import { jwtConfig } from "@app/configs";
import { ChatConversation } from "@app/entities/chat-conversation.entity";
import { ChatMessage } from "@app/entities/chat-message.entity";
import { DbTransactionService } from "@app/services/db-transaction.service";
import { CloudinaryModule } from "@app/vendors/cloudinary";
import { forwardRef, Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { JwtModule } from "@nestjs/jwt";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Order } from "src/orders/entities/order.entity";
import { OrderStatus } from "src/orders/entities/orderStatus.entity";
import { OrdersModule } from "src/orders/orders.module";
import { WebsocketAuthenticationGuard } from "../common/guards/websocket-authentication.guard";
import { ImagesModule } from "../images/images.module";
import { ShopsModule } from "../shops/shops.module";
import { UsersModule } from "../users/users.module";
import { ChatController } from "./controllers/chat/chat.controller";
import { EventsGateway } from "./events.gateway";
import { ChatService } from "./services/chat/chat.service";

//test reaolve conflict error.
@Module({
  imports: [
    TypeOrmModule.forFeature([
      ChatConversation,
      ChatMessage,
      OrderStatus,
      Order,
    ]),
    JwtModule.registerAsync(jwtConfig.asProvider()),
    ConfigModule.forFeature(jwtConfig),
    CloudinaryModule,
    UsersModule,
    ShopsModule,
    forwardRef(() => OrdersModule),
    ImagesModule,
  ],
  providers: [
    EventsGateway,
    ChatService,
    WebsocketAuthenticationGuard,
    DbTransactionService,
  ],
  controllers: [ChatController],
  exports: [ChatService, EventsGateway],
})
export class EventsModule {}
