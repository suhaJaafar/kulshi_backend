import { Module, forwardRef } from "@nestjs/common";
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
import { IamModule } from "src/iam/iam.module";
import { TasksService } from "./cornjobs/users.task.service";

@Module({
  imports: [
    TypeOrmModule.forFeature([User, Service, PhoneNumber, KulGeolocation]),
    CloudinaryModule,
    forwardRef(() => IamModule),
  ],
  controllers: [UsersController],
  providers: [UsersService, ConfigService, DbTransactionService, TasksService],
  exports: [UsersService],
})
export class UsersModule {}
