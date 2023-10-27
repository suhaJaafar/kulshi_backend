import { ConfigService } from "@nestjs/config";
import { EmailProvider } from "./email.provider";
import { NotifyService } from "./notify.service";
import { Module } from "@nestjs/common";
import { TwilioProvider } from "src/iam/providers/twilio/twilio.provider";

@Module({
  providers: [ConfigService, NotifyService, EmailProvider, TwilioProvider],
  exports: [NotifyService, EmailProvider, TwilioProvider],
})
export class NotifyModule {}
