import { Module } from "@nestjs/common";
import { NotificationsService } from "./notifications.service";
import { NotificationsController } from "./notifications.controller";
import { TypeOrmModule } from "@nestjs/typeorm";
import { UsersModule } from "../users/users.module";
import { User } from "@app/entities/user.entity";
import { UserDevice } from "./entities/user-device.entity";
import { ChatConversation } from "@app/entities/chat-conversation.entity";

@Module({
  imports: [
    TypeOrmModule.forFeature([UserDevice, User, ChatConversation]),
    UsersModule,
  ],
  controllers: [NotificationsController],
  providers: [NotificationsService],
  exports: [NotificationsService],
})
export class NotificationsModule {}
