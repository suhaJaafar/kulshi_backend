import { Module } from "@nestjs/common";
import { PhoneNumbersService } from "./phone-numbers.service";
import { PhoneNumbersController } from "./phone-numbers.controller";
import { PhoneNumber } from "./entities/phone-number.entity";
import { TypeOrmModule } from "@nestjs/typeorm";
import { UsersModule } from "../users/users.module";
import { OtpService } from "../iam/identity/otp.service";
import { ConfigModule } from "@nestjs/config";
import { TwilioModule } from "../external-vendors/twilio/twilio.module";

@Module({
  imports: [
    TypeOrmModule.forFeature([PhoneNumber]),
    UsersModule,
    ConfigModule,
    TwilioModule,
  ],
  controllers: [PhoneNumbersController],
  providers: [PhoneNumbersService, OtpService],
  exports: [PhoneNumbersService],
})
export class PhoneNumbersModule {}
