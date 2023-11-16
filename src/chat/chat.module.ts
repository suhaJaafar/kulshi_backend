import { Module } from "@nestjs/common";
import { ChatService } from "./chat.service";
import { ChatGateway } from "./chat.gateway";
import { TypeOrmModule } from "@nestjs/typeorm";
import { User } from "@app/entities/user.entity";
import { UsersService } from "@app/services/users.service";
import { Chat } from "./entities/chat.entity";
import { DbTransactionService } from "@app/services/db-transaction.service";
import { CloudinaryModule } from "@app/vendors/cloudinary";
import { UsersModule } from "src/users/users.module";
import { AccessTokenGuard, CookieAuthGuard } from "@app/guards";
import { JwtModule, JwtService } from "@nestjs/jwt";
import { jwtConfig } from "@app/configs";
import { APP_GUARD } from "@nestjs/core";
import { ConfigModule } from "@nestjs/config";
import { WebSocketAuthenticationGuard } from "../common/guards/websocket-authentication.guard";
import { AuthenticationService } from "@app/services/authentication.service";
import { IamModule } from "src/iam/iam.module";
@Module({
  imports: [
    JwtModule.registerAsync(jwtConfig.asProvider()),
    ConfigModule.forFeature(jwtConfig),
    TypeOrmModule.forFeature([Chat, User]),
    CloudinaryModule,
    UsersModule,
  ],
  providers: [
    ChatGateway,
    ChatService,
    UsersService,
    JwtService,
    DbTransactionService,
    { provide: APP_GUARD, useClass: WebSocketAuthenticationGuard },
    AccessTokenGuard,
    CookieAuthGuard,
  ],
})
export class ChatModule {}
