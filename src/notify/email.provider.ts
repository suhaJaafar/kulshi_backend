import { Provider } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import * as nodemailer from "nodemailer";

export const EMAIL_PROVIDER = "EMAIL_PROVIDER";

export const EmailProvider: Provider = {
  provide: EMAIL_PROVIDER,
  useFactory: (configService: ConfigService) => {
    const transporter = nodemailer.createTransport({
      service: configService.get("MAIL_SERVICE"),
      secure: configService.get("MAIL_SECURE") === "true",
      auth: {
        user: configService.get("MAIL_USER"),
        pass: configService.get("MAIL_PASSWORD"),
      },
    });

    return transporter;
  },
  inject: [ConfigService],
};
