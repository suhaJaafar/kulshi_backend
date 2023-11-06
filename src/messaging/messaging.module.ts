import { Module } from "@nestjs/common";
import { MessagingService } from "./services/messaging.service";
import { TwilioModule } from "@app/vendors/twilio";

@Module({
  imports: [TwilioModule],
  providers: [MessagingService],
  exports: [MessagingService],
})
export class MessagingModule {}
