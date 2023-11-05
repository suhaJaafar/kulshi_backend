import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { GoogleAccountsService } from "@app/services/google-accounts.service";
import { GoogleAccount } from "@app/entities/google-account.entity";
import { GoogleAccountsController } from "./controllers/google-accounts.controller";

@Module({
  imports: [TypeOrmModule.forFeature([GoogleAccount])],
  providers: [GoogleAccountsService],
  controllers: [GoogleAccountsController],
  exports: [GoogleAccountsService],
})
export class GoogleAccountsModule {}
