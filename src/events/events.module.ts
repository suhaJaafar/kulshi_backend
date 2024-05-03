import { Module, forwardRef } from "@nestjs/common";
import { EventsGateway } from "./events.gateway";
import { ChatService } from "./services/chat/chat.service";
import { TypeOrmModule } from "@nestjs/typeorm";
import { ChatConversation } from "@app/entities/chat-conversation.entity";
import { ChatMessage } from "@app/entities/chat-message.entity";
import { UsersModule } from "../users/users.module";
import { ChatController } from "./controllers/chat/chat.controller";
import { DbTransactionService } from "@app/services/db-transaction.service";
import { ShopsModule } from "../shops/shops.module";
import { WebsocketAuthenticationGuard } from "../common/guards/websocket-authentication.guard";
import { JwtModule } from "@nestjs/jwt";
import { jwtConfig } from "@app/configs";
import { ConfigModule } from "@nestjs/config";
import { CloudinaryModule } from "@app/vendors/cloudinary";
import { OrdersModule } from "src/orders/orders.module";
import { Order } from "src/orders/entities/order.entity";
import { OrdersService } from "src/orders/services/orders.service";
import { ImagesModule } from "../images/images.module";
import { OrderStatus } from "src/orders/entities/orderStatus.entity";

@Module({
  imports: [
    TypeOrmModule.forFeature([ChatConversation, ChatMessage, OrderStatus, Order]),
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
    DbTransactionService,
    WebsocketAuthenticationGuard,
  ],
  controllers: [ChatController],
  exports: [ChatService, EventsGateway],
})
export class EventsModule {}
