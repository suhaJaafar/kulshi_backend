import { ConfigService } from "@nestjs/config";
import { NotifyService } from "./services/notify.service";
import { Module } from "@nestjs/common";
import { MessagingModule } from "../messaging/messaging.module";
import { MailingModule } from "../mailing/mailing.module";

@Module({
  imports: [MailingModule, MessagingModule],
  providers: [ConfigService, NotifyService],
  exports: [NotifyService],
})
export class NotifyModule {}
