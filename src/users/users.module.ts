import { Module } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { TypeOrmModule } from "@nestjs/typeorm";
import { UsersService } from "@app/services/users.service";
import { User } from "@app/entities/user.entity";
import { CloudinaryModule } from "@app/vendors/cloudinary";
import { DbTransactionService } from "@app/services/db-transaction.service";
import { Service } from "@app/entities/service.entity";
import { PhoneNumber } from "@app/entities/phone-number.entity";
import { KulGeolocation } from "@app/entities/kul-geolocation.entity";
import { UsersController } from "./controllers/users.controller";

@Module({
  imports: [
    TypeOrmModule.forFeature([User, Service, PhoneNumber, KulGeolocation]),
    CloudinaryModule,
  ],
  controllers: [UsersController],
  providers: [UsersService, ConfigService, DbTransactionService],
  exports: [UsersService],
})
export class UsersModule {}
