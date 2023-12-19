import { Inject, Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import Mail from "nodemailer/lib/mailer";
import { NODEMAILER_PROVIDER } from "@app/constants";

interface MailOptions
  extends Pick<Mail.Options, "to" | "subject" | "text" | "html"> {}

@Injectable()
export class NodeMailerService {
  constructor(
    @Inject(NODEMAILER_PROVIDER) private nodeMailerProvider: Mail,
    private readonly configService: ConfigService,
  ) {}

  async sendEmail({ to, subject, html, text }: MailOptions) {
    const mailOptions: Mail.Options = {
      from: this.configService.get<string>("MAIL_USER"),
      to,
      subject,
      html,
      text,
    };

    await this.nodeMailerProvider.sendMail(mailOptions);
  }
}
