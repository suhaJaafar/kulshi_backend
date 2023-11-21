import { Module } from "@nestjs/common";
import { TwilioService } from "./services/twilio.service";
import {
  TwilioMessagingProvider,
  TwilioNotifyProvider,
  TwilioVerifyProvider,
} from "./providers/twilio";
import { ConfigModule } from "@nestjs/config";

@Module({
  imports: [ConfigModule],
  providers: [
    TwilioVerifyProvider,
    TwilioMessagingProvider,
    TwilioNotifyProvider,
    TwilioService,
  ],
  exports: [TwilioService],
})
export class TwilioModule {}
