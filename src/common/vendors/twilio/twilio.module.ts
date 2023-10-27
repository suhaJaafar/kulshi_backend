import { Module } from "@nestjs/common";
import { TwilioService } from "./services/twilio.service";
import {
  TwilioMessagingProvider,
  TwilioVerifyProvider,
} from "./providers/twilio";
import { ConfigModule } from "@nestjs/config";

@Module({
  imports: [ConfigModule],
  providers: [TwilioVerifyProvider, TwilioMessagingProvider, TwilioService],
  exports: [TwilioService],
})
export class TwilioModule {}
