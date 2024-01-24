import { Module } from "@nestjs/common";
import { SupportController } from "./controllers/support.controller";
import { SupportService } from "./services/support.service";
import { MailerModule } from "@nestjs-modules/mailer";

@Module({
  imports: [MailerModule],
  controllers: [SupportController],
  providers: [SupportService],
})
export class SupportModule {}
