import { Module } from "@nestjs/common";
import { ChatGateway } from "./chat.gateway";
import { ChatService } from "./services/chat/chat.service";
import { TypeOrmModule } from "@nestjs/typeorm";
import { ChatConversation } from "@app/entities/chat-conversation.entity";
import { ChatMessage } from "@app/entities/chat-message.entity";
import { UsersModule } from "../users/users.module";
import { ChatController } from "./controllers/chat/chat.controller";
import { DbTransactionService } from "@app/services/db-transaction.service";
import { ShopsModule } from "../shops/shops.module";

@Module({
  imports: [
    UsersModule,
    ShopsModule,
    TypeOrmModule.forFeature([ChatConversation, ChatMessage]),
  ],
  providers: [ChatGateway, ChatService, DbTransactionService],
  controllers: [ChatController],
})
export class ChatModule {}
