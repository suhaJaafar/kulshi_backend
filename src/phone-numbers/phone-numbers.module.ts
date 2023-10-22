import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { PhoneNumbersService } from "@app/services/phone-numbers.service";
import { PhoneNumber } from "@app/entities/phone-number.entity";
import { OtpService } from "@app/services/otp.service";
import { ConfigModule } from "@nestjs/config";
import { TwilioModule } from "@app/vendors/twilio";
import { PhoneNumbersController } from "./controllers/phone-numbers.controller";
import { UsersModule } from "../users/users.module";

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
