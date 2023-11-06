import { Injectable, Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import * as handlebars from "handlebars";
import * as fs from "fs";
import { MessagingService } from "@app/services/messaging.service";
import { PhoneDto } from "@app/dto/phone.dto";
import { MailingService } from "@app/services/mailing.service";

@Injectable()
export class NotifyService {
  private readonly logger = new Logger(NotifyService.name);

  constructor(
    private readonly configService: ConfigService,
    private readonly mailingService: MailingService,
    private readonly messagingService: MessagingService,
  ) {}

  async sendApprovalEmail(userEmail: string, shopName: string) {
    const template = fs.readFileSync(
      "src/notify/templates/approved.hbs",
      "utf8",
    );
    const compiledTemplate = handlebars.compile(template);
    await this.mailingService.sendEmail({
      to: userEmail,
      subject: "تم قبول طلبك لأضافة محل  ",
      html: compiledTemplate({
        name: shopName,
      }),
    });
  }

  async sendRejectEmail(userEmail: string, shopName: string) {
    const template = fs.readFileSync(
      "src/notify/templates/rejected.hbs",
      "utf8",
    );
    const compiledTemplate = handlebars.compile(template);
    await this.mailingService.sendEmail({
      to: userEmail,
      subject: "تم رفض طلبك لأضافة محل محل ",
      html: compiledTemplate({
        name: shopName,
      }),
    });
  }

  async sendMessage(phoneNumber: PhoneDto, message: string): Promise<void> {
    await this.messagingService.sendMessage(phoneNumber, message);
  }
}
