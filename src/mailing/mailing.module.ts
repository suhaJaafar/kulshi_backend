import { Module } from "@nestjs/common";
import { MailingService } from "./services/mailing.service";
import { NodeMailerModule } from "@app/vendors/nodemailer/node-mailer.module";

@Module({
  imports: [NodeMailerModule],
  providers: [MailingService],
  exports: [MailingService],
})
export class MailingModule {}
