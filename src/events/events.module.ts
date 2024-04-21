import { Module } from "@nestjs/common";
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
import { ImagesModule } from "../images/images.module";

@Module({
  imports: [
    TypeOrmModule.forFeature([ChatConversation, ChatMessage]),
    JwtModule.registerAsync(jwtConfig.asProvider()),
    ConfigModule.forFeature(jwtConfig),
    CloudinaryModule,
    UsersModule,
    ShopsModule,
    ImagesModule,
  ],
  providers: [
    EventsGateway,
    ChatService,
    DbTransactionService,
    WebsocketAuthenticationGuard,
  ],
  controllers: [ChatController],
})
export class EventsModule {}
