import { BadRequestException, Injectable, Logger } from "@nestjs/common";
import { firebaseAdmin } from "../firebase.config";
import { ChatMessage } from "@app/entities/chat-message.entity";
import { UserDevice } from "./entities/user-device.entity";
import { IsNull, Not, Repository } from "typeorm";
import { InjectRepository } from "@nestjs/typeorm";
import { User } from "@app/entities/user.entity";
import { ChatParticipantType } from "../common/enums/chat.enum";
import {
  BroadcastNotificationDto,
  SaveUserDeviceDto,
  SendNotificationDto,
} from "./dto/user-device.dto";
import { UserDeviceDetailsDto } from "./dto/user-device-details.dto";
import { GenericValidationError } from "@app/dto/validation-error.dto";

@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);

  constructor(
    @InjectRepository(UserDevice)
    private readonly userDeviceRepo: Repository<UserDevice>,
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
  ) {}

  async save(
    saveUserDeviceDto: SaveUserDeviceDto,
    activeUser: ActiveUserData,
  ): Promise<UserDeviceDetailsDto> {
    const { ...userDeviceData } = saveUserDeviceDto;

    const user = await this.userRepo.findOne({
      where: { id: activeUser.sub },
    });

    if (!user) {
      throw new BadRequestException(
        GenericValidationError.errorFrom({
          property: "userId",
          message: `No user found matching the ID: ${user}`,
        }),
      );
    }

    const userDevice = this.userDeviceRepo.create({
      ...userDeviceData,
      user,
    });

    const saved = await this.userDeviceRepo.save(userDevice);
    return UserDeviceDetailsDto.fromEntity(saved);
  }

  public async sendNotification(message: ChatMessage): Promise<void> {
    try {
      let receiverId: string | undefined;

      if (message.participantType === ChatParticipantType.User) {
        receiverId = message.conversation.shop?.user?.id;
      } else if (message.participantType === ChatParticipantType.Shop) {
        receiverId = message.conversation.user?.id;
      }

      if (!receiverId) {
        this.logger.error("Receiver not found for the conversation");
        return;
      }

      const userDevices = await this.userDeviceRepo.find({
        where: { user: { id: receiverId } },
        select: { token: true },
      });

      if (userDevices.length === 0) {
        this.logger.warn("No FCM tokens found for the receiver");
        return;
      }

      const tokens = userDevices.map((device) => device.token);

      // Create an instance of SendNotificationDto
      const notificationDto = new SendNotificationDto();
      notificationDto.title = `New message from ${message.user?.givenName}`;
      notificationDto.body = message.content ?? "You have a new message";

      const messagePayload = {
        notification: {
          title: notificationDto.title,
          body: notificationDto.body,
        },
        data: {
          conversationId: message.conversation.id.toString(),
          senderId: message.user?.id?.toString() ?? "",
        },
        tokens,
      };

      const response = await firebaseAdmin
        .messaging()
        .sendEachForMulticast(messagePayload);

      // Handle failures
      if (response.failureCount > 0) {
        response.responses.forEach((resp) => {
          if (!resp.success) {
            this.logger.error(
              `Failed to send notification to token: ${resp.error}`,
            );
          }
        });
      } else {
        this.logger.log("Notification sent successfully");
      }
    } catch (error) {
      this.logger.error("Error sending notification", error);
    }
  }

  async findAllUsersWithFcmTokens(): Promise<User[]> {
    return this.userRepo.find({
      where: {
        fcmTokens: { token: Not(IsNull()) },
      },
      relations: { fcmTokens: true },
      select: {
        id: true,
        fcmTokens: {
          id: true,
          token: true,
        },
      },
    });
  }

  async sendBroadcastNotification(
    broadcastNotificationDto: BroadcastNotificationDto,
  ): Promise<void> {
    try {
      const users = await this.findAllUsersWithFcmTokens();

      if (!users.length) {
        this.logger.log("No users with FCM tokens found.");
        return;
      }

      const tokens = users.flatMap((user) =>
        (user.fcmTokens ?? [])
          .map((tokenEntity) => tokenEntity.token)
          .filter((token) => token !== undefined),
      );

      if (tokens.length === 0) {
        this.logger.log("No valid FCM tokens found.");
        return;
      }

      const payload = {
        notification: broadcastNotificationDto,
      };

      const messagePayload = {
        ...payload,
        tokens,
      };

      // Send the notification
      const response = await firebaseAdmin
        .messaging()
        .sendEachForMulticast(messagePayload);

      // Handle failures
      if (response.failureCount > 0) {
        response.responses.forEach((resp, idx) => {
          if (!resp.success) {
            this.logger.error(
              `Failed to send notification to token: ${tokens[idx]}, error: ${resp.error}`,
            );
          }
        });
      }
    } catch (error) {
      this.logger.error("Error sending broadcast notification", error);
    }
  }
}
