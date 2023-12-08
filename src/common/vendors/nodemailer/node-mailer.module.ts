import { Module } from "@nestjs/common";
import { NodeMailerProvider } from "@app/vendors/nodemailer/providers/node-mailer";
import { ConfigModule } from "@nestjs/config";
import { NodeMailerService } from "@app/vendors/nodemailer/services/node-mailer.service";

@Module({
  imports: [ConfigModule],
  providers: [NodeMailerProvider, NodeMailerService],
  exports: [NodeMailerService],
})
export class NodeMailerModule {}
