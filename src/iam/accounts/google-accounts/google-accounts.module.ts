import { Module } from "@nestjs/common";
import { GoogleAccountsService } from "./google-accounts.service";
import { GoogleAccountsController } from "./google-accounts.controller";
import { TypeOrmModule } from "@nestjs/typeorm";
import { GoogleAccount } from "./entities/google-account.entity";

@Module({
  imports: [TypeOrmModule.forFeature([GoogleAccount])],
  providers: [GoogleAccountsService],
  controllers: [GoogleAccountsController],
  exports: [GoogleAccountsService],
})
export class GoogleAccountsModule {}
