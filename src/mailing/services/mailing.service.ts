import { Injectable } from "@nestjs/common";
import { NodeMailerService } from "@app/vendors/nodemailer/services/node-mailer.service";
import Mail from "nodemailer/lib/mailer";

interface MailOptions
  extends Pick<Mail.Options, "to" | "subject" | "text" | "html"> {}

@Injectable()
export class MailingService {
  constructor(private readonly nodeMailerService: NodeMailerService) {}

  async sendEmail({ to, subject, html, text }: MailOptions) {
    await this.nodeMailerService.sendEmail({ to, subject, html, text });
  }
}
