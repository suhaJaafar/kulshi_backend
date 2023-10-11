import { ConfigService } from '@nestjs/config';
import { EmailProvider } from './email.provider';
import { EmailService } from './email.service';
import { Module } from '@nestjs/common';

@Module({
  providers: [ConfigService, EmailService, EmailProvider],
  exports: [EmailService, EmailProvider],
})
export class EmailModule {}
