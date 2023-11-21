import { Module } from "@nestjs/common";
import { ChatGateway } from "./chat.gateway";
import { TypeOrmModule } from "@nestjs/typeorm";
import { UsersService } from "@app/services/users.service";
import { ChatConversation } from "@app/entities/chat-conversation.entity";
import { DbTransactionService } from "@app/services/db-transaction.service";
import { CloudinaryModule } from "@app/vendors/cloudinary";
import { UsersModule } from "src/users/users.module";
import { AccessTokenGuard, CookieAuthGuard } from "@app/guards";
import { JwtModule, JwtService } from "@nestjs/jwt";
import { jwtConfig } from "@app/configs";
import { ConfigModule } from "@nestjs/config";
import { ChatService } from "@app/services/chat.service";
import { ChatMessage } from "@app/entities/chat-message.entity";
import { IamModule } from "../iam/iam.module";
import { User } from "@app/entities/user.entity";
import { ChatConversationController } from "./controllers/chat-conversation.controller";

@Module({
  imports: [
    JwtModule.registerAsync(jwtConfig.asProvider()),
    ConfigModule.forFeature(jwtConfig),
    TypeOrmModule.forFeature([ChatConversation, ChatMessage, User]),
    CloudinaryModule,
    UsersModule,
    IamModule,
  ],
  providers: [
    ChatGateway,
    ChatService,
    UsersService,
    JwtService,
    DbTransactionService,
    AccessTokenGuard,
    CookieAuthGuard,
  ],
  controllers: [ChatConversationController],
})
export class ChatModule {}
