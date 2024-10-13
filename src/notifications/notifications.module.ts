import { Module } from "@nestjs/common";
import { NotificationsService } from "./services/notifications.service";
import { NotificationsController } from "./controllers/notifications.controller";
import { TypeOrmModule } from "@nestjs/typeorm";
import { UsersModule } from "../users/users.module";
import { User } from "@app/entities/user.entity";
import { UserDevice } from "./entities/user-device.entity";
import { ChatConversation } from "@app/entities/chat-conversation.entity";
import { FirebaseModule } from "@app/vendors/firebase";

@Module({
  imports: [
    TypeOrmModule.forFeature([UserDevice, User, ChatConversation]),
    UsersModule,
    FirebaseModule,
  ],
  controllers: [NotificationsController],
  providers: [NotificationsService],
  exports: [NotificationsService],
})
export class NotificationsModule {}
