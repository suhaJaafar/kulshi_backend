import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { AppleAccountsService } from "@app/services/apple-accounts.service";
import { AppleAccount } from "@app/entities/apple-account.entity";
import { AppleAccountsController } from "./controllers/apple-accounts.controller";

@Module({
  imports: [TypeOrmModule.forFeature([AppleAccount])],
  providers: [AppleAccountsService],
  controllers: [AppleAccountsController],
  exports: [AppleAccountsService],
})
export class AppleAccountsModule {}
