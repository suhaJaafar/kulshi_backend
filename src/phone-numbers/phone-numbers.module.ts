import { Module, forwardRef } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { PhoneNumbersService } from "@app/services/phone-numbers.service";
import { PhoneNumber } from "@app/entities/phone-number.entity";
import { ConfigModule } from "@nestjs/config";
import { PhoneNumbersController } from "./controllers/phone-numbers.controller";
import { UsersModule } from "../users/users.module";
import { MessagingModule } from "../messaging/messaging.module";

@Module({
  imports: [
    TypeOrmModule.forFeature([PhoneNumber]),
    forwardRef(() => UsersModule),
    ConfigModule,
    MessagingModule,
  ],
  controllers: [PhoneNumbersController],
  providers: [PhoneNumbersService],
  exports: [PhoneNumbersService],
})
export class PhoneNumbersModule {}
