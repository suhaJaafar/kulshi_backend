import { Injectable, Logger } from "@nestjs/common";
import { SupportedLanguages } from "@app/enums";
import { MailerService } from "@nestjs-modules/mailer";
import { ShopRequest } from "@app/entities/shop-request.entity";
import { texts } from "../constants";
import { MessagingService } from "@app/services/messaging.service";
import { ConfigService } from "@nestjs/config";

@Injectable()
export class ShopRequestsNotificationService {
  private readonly logger = new Logger(ShopRequestsNotificationService.name);
  constructor(
    private readonly mailerService: MailerService,
    private readonly messagingService: MessagingService,
    private readonly config: ConfigService,
  ) {}

  async sendApprovalEmailNotification(shopRequest: ShopRequest): Promise<void> {
    const nodeEnv = this.config.getOrThrow("NODE_ENV");
    const isDev = nodeEnv === "development";
    if (isDev) return;
    const title =
      shopRequest.language === SupportedLanguages.English
        ? texts.rejected.emailTitle.english
        : texts.rejected.emailTitle.arabic;
    try {
      await this.mailerService.sendMail({
        to: shopRequest.email,
        subject: title,
        template: "shop-request-rejected",
        context: {
          title,
          arabic: shopRequest.language !== SupportedLanguages.English,
        },
      });
      this.logger.log(
        `Acceptance email sent successfully to: ${shopRequest.email}`,
      );
    } catch (error) {
      this.logger.error(
        `Failed to send email acceptance notification to ${shopRequest.email} - Error: ${error}`,
      );
      throw error;
    }
  }

  async sendApprovalSMSNotification(shopRequest: ShopRequest): Promise<void> {
    const nodeEnv = this.config.getOrThrow("NODE_ENV");
    const isDev = nodeEnv === "development";
    if (isDev) return;
    try {
      const message =
        shopRequest.language === SupportedLanguages.English
          ? texts.approved.sms.english
          : texts.approved.sms.arabic;
      await this.messagingService.sendMessage(
        {
          phoneNumber: shopRequest.phoneNumber,
          countryCode: shopRequest.countryCode,
        },
        message,
      );
      const phone = `+${shopRequest.countryCode}${shopRequest.phoneNumber}`;
      this.logger.log(`Acceptance SMS sent successfully to: ${phone}`);
    } catch (error) {
      this.logger.error(
        `Failed to send SMS acceptance notification to ${shopRequest.phoneNumber} - Error: ${error}`,
      );
      throw error;
    }
  }

  async sendRejectionEmailNotification(
    shopRequest: ShopRequest,
  ): Promise<void> {
    const nodeEnv = this.config.getOrThrow("NODE_ENV");
    const isDev = nodeEnv === "development";
    if (isDev) return;
    try {
      const title =
        shopRequest.language === SupportedLanguages.English
          ? texts.rejected.emailTitle.english
          : texts.rejected.emailTitle.arabic;
      await this.mailerService.sendMail({
        to: shopRequest.email,
        subject: title,
        template: "shop-request-rejected",
        context: {
          title,
          arabic: shopRequest.language !== SupportedLanguages.English,
        },
      });
      this.logger.log(
        `Rejection email sent successfully to: ${shopRequest.email}`,
      );
    } catch (error) {
      this.logger.error(
        `Failed to send email rejection notification to ${shopRequest.email} - Error: ${error}`,
      );
      throw error;
    }
  }

  async sendRejectionSMSNotification(shopRequest: ShopRequest): Promise<void> {
    const nodeEnv = this.config.getOrThrow("NODE_ENV");
    const isDev = nodeEnv === "development";
    if (isDev) return;
    try {
      const message =
        shopRequest.language === SupportedLanguages.English
          ? texts.rejected.sms.english
          : texts.rejected.sms.arabic;
      await this.messagingService.sendMessage(
        {
          phoneNumber: shopRequest.phoneNumber,
          countryCode: shopRequest.countryCode,
        },
        message,
      );
      const phone = `+${shopRequest.countryCode}${shopRequest.phoneNumber}`;
      this.logger.log(`Rejection SMS sent successfully to: ${phone}`);
    } catch (error) {
      this.logger.error(
        `Failed to send SMS rejection notification to ${shopRequest.phoneNumber} - Error: ${error}`,
      );
      throw error;
    }
  }
}
