import { ConfigService } from "@nestjs/config";
import { EmailProvider } from "./email.provider";
import { NotifyService } from "./notify.service";
import { Module } from "@nestjs/common";
import { TwilioNotifyProvider } from "src/iam/providers/twilio/twilio.provider";

@Module({
  providers: [
    ConfigService,
    NotifyService,
    EmailProvider,
    TwilioNotifyProvider,
  ],
  exports: [NotifyService, EmailProvider, TwilioNotifyProvider],
})
export class NotifyModule {}
