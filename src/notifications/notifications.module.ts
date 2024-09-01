import { Module } from "@nestjs/common";
import { NotificationsService } from "./notifications.service";
import { NotificationsController } from "./notifications.controller";
import { TypeOrmModule } from "@nestjs/typeorm";
import { UsersModule } from "../users/users.module";
import { User } from "@app/entities/user.entity";
import { Notification } from "./entities/notification.entity";

@Module({
  imports: [
    TypeOrmModule.forFeature([Notification, User]),
    UsersModule,

    // forwardRef(() => OrdersModule),
  ],
  controllers: [NotificationsController],
  providers: [NotificationsService],
  exports: [NotificationsService],
})
export class NotificationsModule {}
