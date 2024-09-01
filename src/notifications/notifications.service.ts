import { Injectable, Logger } from "@nestjs/common";
import { firebaseAdmin } from "../firebase.config";
import { UserDto } from "@app/dto/user.dto";
import { ChatMessage } from "@app/entities/chat-message.entity";
import { UsersService } from "@app/services/users.service";
import { Notification } from "./entities/notification.entity";
import { IsNull, Not, Repository } from "typeorm";
import { InjectRepository } from "@nestjs/typeorm";
import { User } from "@app/entities/user.entity";
// import { CloudinaryService } from "@app/vendors/cloudinary";
// import { DbTransactionService } from "@app/services/db-transaction.service";

@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);

  constructor(
    @InjectRepository(Notification)
    private readonly notificationRepo: Repository<Notification>,
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
    private readonly usersService: UsersService,
    // private readonly cloudinaryService: CloudinaryService,
    // private readonly dbTransactionService: DbTransactionService,
  ) {}

  async updateFcmToken(
    activeUser: ActiveUserData,
    token: string | string[],
  ): Promise<UserDto | any> {
    const tokensArray = Array.isArray(token) ? token : [token];
    const user = await this.usersService.findSelf(activeUser);
    if (!user) {
      throw new Error("User not found");
    }
    const userToken = await this.usersService.findOneById(activeUser.sub, {
      relations: ["fcmTokens"],
      select: {
        id: true,
        fcmTokens: {
          id: true,
          token: true,
        },
      },
    });

    user.fcmTokens = userToken?.fcmTokens || [];

    const existingTokenStrings =
      user?.fcmTokens?.map((fcmToken) => fcmToken.token) || [];
    const newTokens = tokensArray.filter(
      (token) => !existingTokenStrings.includes(token),
    );
    const newFcmTokenEntities = newTokens.map((token) =>
      Notification.create({ token }),
    );
    const updatedTokens = [...(user?.fcmTokens || []), ...newFcmTokenEntities];
    await this.usersService.update(activeUser.sub, {
      fcmTokens: updatedTokens,
    });

    return user;
  }

  findAll() {
    return `This action returns all notifications`;
  }

  findOne(id: number) {
    return `This action returns a #${id} notification`;
  }

  remove(id: number) {
    return `This action removes a #${id} notification`;
  }

  async sendTestNotification(registrationToken: string) {
    const message = {
      notification: {
        title: "Test Notification",
        body: "This is a test notification sent from NestJS",
      },
      token: registrationToken,
    };

    try {
      const response = await firebaseAdmin.messaging().send(message);
      console.log("Successfully sent message:", response);
    } catch (error) {
      console.error("Error sending message:", error);
    }
  }

  public async sendNotification(
    message: ChatMessage,
    activeUser: ActiveUserData,
  ): Promise<void> {
    try {
      const activeReceiver = await this.usersService.findSelf(activeUser);

      if (!activeReceiver) {
        throw new Error("User not found");
      }

      const receiverToken = await this.usersService.findOneById(
        activeUser.sub,
        {
          relations: ["fcmTokens"],
          select: {
            id: true,
            fcmTokens: {
              id: true,
              token: true,
            },
          },
        },
      );

      if (
        !receiverToken ||
        !receiverToken.fcmTokens ||
        receiverToken.fcmTokens.length === 0
      ) {
        return;
      }

      // Extract the actual token strings from the FcmToken entities
      const tokens = receiverToken.fcmTokens.map(
        (tokenEntity) => tokenEntity.token,
      );

      const payload = {
        notification: {
          title: `New message from ${message.user?.givenName}`,
          body: message.content ?? "",
        },
        data: {
          conversationId: message.conversation.id.toString(),
          senderId: message.user?.id?.toString() ?? "",
        },
      };

      const messagePayload = {
        ...payload,
        tokens,
      };

      const response = await firebaseAdmin
        .messaging()
        .sendEachForMulticast(messagePayload);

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
      relations: ["fcmTokens"],
      select: {
        id: true,
        fcmTokens: {
          id: true,
          token: true,
        },
      },
    });
  }

  async sendBroadcastNotification(title: string, body: string): Promise<void> {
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

      // Build the notification payload
      const payload = {
        notification: {
          title,
          body,
        },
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
      } else {
        this.logger.log("Broadcast notification sent successfully.");
      }
    } catch (error) {
      this.logger.error("Error sending broadcast notification", error);
    }
  }
}
