import {
  Injectable,
  InternalServerErrorException,
  Logger,
  UnauthorizedException,
} from "@nestjs/common";
import { FirebaseService } from "@app/vendors/firebase";
import { ChatMessage } from "@app/entities/chat-message.entity";
import { UserDevice } from "@app/entities/user-device.entity";
import { IsNull, Not, Repository } from "typeorm";
import { InjectRepository } from "@nestjs/typeorm";
import { User } from "@app/entities/user.entity";
import { ChatParticipantType } from "@app/enums";
import { CreateUserDeviceDto } from "@app/dto/create-user-device.dto";
import { ChatConversation } from "@app/entities/chat-conversation.entity";
import { conflictBoundary } from "@app/utils";
import { BroadcastNotificationDto } from "@app/dto/broadcast-notification.dto";
import { SendTestNotificationDto } from "@app/dto/send-test-notification.dto";

@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);

  constructor(
    @InjectRepository(UserDevice)
    private readonly userDeviceRepo: Repository<UserDevice>,
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
    @InjectRepository(ChatConversation)
    private readonly conversationRepo: Repository<ChatConversation>,
    private readonly firebaseService: FirebaseService,
  ) {}

  async registerDevice(
    dto: CreateUserDeviceDto,
    activeUser: ActiveUserData,
  ): Promise<void> {
    const user = await this.userRepo.findOne({ where: { id: activeUser.sub } });
    if (!user) throw new UnauthorizedException();

    const existingDevice = await this.userDeviceRepo.findOne({
      where: { token: dto.token },
      relations: { user: true },
      select: { id: true, token: true, user: { id: true } },
    });
    // If the device is already registered to a user, return
    if (existingDevice?.user) return;

    try {
      if (existingDevice) {
        await this.userDeviceRepo.save({
          ...existingDevice,
          user,
        });
      } else {
        await this.userDeviceRepo.save(UserDevice.create({ ...dto, user }));
      }
    } catch (e) {
      conflictBoundary(e);
      throw new InternalServerErrorException();
    }
  }

  async registerDeviceForGuest(dto: CreateUserDeviceDto): Promise<void> {
    const existingDevice = await this.userDeviceRepo.findOne({
      where: { token: dto.token },
      select: { token: true },
    });
    if (existingDevice) return;

    try {
      await this.userDeviceRepo.save(UserDevice.create(dto));
    } catch (e) {
      conflictBoundary(e);
      throw new InternalServerErrorException();
    }
  }

  public async notifyMessageReceiver(
    message: ChatMessage,
    conversationId: number,
  ): Promise<void> {
    try {
      let receiverId: string | undefined;
      let senderName: string | undefined;
      const conversation = await this.conversationRepo.findOne({
        where: { id: conversationId },
        relations: {
          user: { shop: true },
          shop: { user: true },
        },
        select: {
          id: true,
          shop: { id: true, name: true, user: { id: true } },
          user: { id: true, givenName: true },
        },
      });

      if (message.participantType === ChatParticipantType.User) {
        receiverId = conversation?.shop?.user?.id;
        senderName = conversation?.user?.givenName;
      } else if (message.participantType === ChatParticipantType.Shop) {
        receiverId = conversation?.user?.id;
        senderName = conversation?.shop?.name;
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

      if (!senderName) {
        this.logger.error(
          "Could not determine the sender of the message. Message ID: ",
          message.id,
        );
        return;
      }
      const response = await this.firebaseService.broadcastNotification({
        notification: {
          title: `رسالة جديدة من  ${senderName}`,
          body: message.content ?? "لديك رسالة جديدة",
        },
        data: {
          conversationId: message.conversation.id.toString(),
          senderId: message.user?.id?.toString() ?? "",
        },
        tokens,
      });

      // Handle failures
      if (response.failureCount > 0) {
        response.responses.forEach((resp, i) => {
          if (resp.error) {
            const expiredCode = "messaging/registration-token-not-registered";
            if (resp.error.code === expiredCode) {
              this.userDeviceRepo.delete({ token: tokens[i] });
            } else {
              this.logger.error(
                `Failed to send notification to token: ${resp.error}`,
              );
            }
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
        userDevices: { token: Not(IsNull()) },
      },
      relations: { userDevices: true },
      select: {
        id: true,
        userDevices: {
          id: true,
          token: true,
        },
      },
    });
  }

  async sendBroadcastNotification(
    dto: BroadcastNotificationDto,
  ): Promise<void> {
    try {
      const users = await this.findAllUsersWithFcmTokens();

      if (!users.length) {
        this.logger.log("No users with FCM tokens found.");
        return;
      }

      const tokens = users.flatMap((user) =>
        (user.userDevices ?? [])
          .map((tokenEntity) => tokenEntity.token)
          .filter(Boolean),
      );

      if (tokens.length === 0) {
        this.logger.log("No valid FCM tokens found.");
        return;
      }
      // Send the notification
      const response = await this.firebaseService.broadcastNotification({
        notification: dto,
        tokens,
      });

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

  async sendTestNotification({ token, ...dto }: SendTestNotificationDto) {
    try {
      await this.firebaseService.sendNotification({
        notification: dto,
        token,
      });
    } catch (e) {
      this.logger.error(
        `Failed to send test notification to token: ${token}, error: ${e}`,
      );
      throw new InternalServerErrorException(String(e));
    }
  }
}
