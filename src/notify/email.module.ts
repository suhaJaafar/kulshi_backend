import { ConfigService } from '@nestjs/config';
import { EmailProvider } from './email.provider';
import { NotifyService } from './notify.service';
import { Module } from '@nestjs/common';

@Module({
  providers: [ConfigService, NotifyService, EmailProvider],
  exports: [NotifyService, EmailProvider],
})
export class NotifyModule {}
