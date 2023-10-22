import { Module } from "@nestjs/common";
import { TwilioService } from "./twilio.service";
import { TwilioMessagingProvider, TwilioVerifyProvider } from "./twilio";
import { ConfigModule } from "@nestjs/config";

@Module({
  imports: [ConfigModule],
  providers: [TwilioVerifyProvider, TwilioMessagingProvider, TwilioService],
  exports: [TwilioService],
})
export class TwilioModule {}
