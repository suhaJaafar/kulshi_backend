import { Module } from '@nestjs/common';
import { PhoneNumbersService } from './phone-numbers.service';
import { PhoneNumbersController } from './phone-numbers.controller';
import { PhoneNumber } from './entities/phone-number.entity';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsersModule } from '../users/users.module';
import { OtpService } from '../iam/identity/otp.service';
import { TwilioVerifyProvider } from '../iam/providers/twilio/twilio.provider';
import { ConfigModule } from '@nestjs/config';

@Module({
  imports: [TypeOrmModule.forFeature([PhoneNumber]), UsersModule, ConfigModule],
  controllers: [PhoneNumbersController],
  providers: [PhoneNumbersService, TwilioVerifyProvider, OtpService],
  exports: [PhoneNumbersService],
})
export class PhoneNumbersModule {}
