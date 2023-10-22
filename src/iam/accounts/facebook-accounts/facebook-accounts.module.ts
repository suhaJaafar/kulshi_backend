import { Module } from "@nestjs/common";
import { FacebookAccountsService } from "./facebook-accounts.service";
import { FacebookAccountsController } from "./facebook-accounts.controller";
import { TypeOrmModule } from "@nestjs/typeorm";
import { FacebookAccount } from "./entities/facebook-account.entity";

@Module({
  imports: [TypeOrmModule.forFeature([FacebookAccount])],
  providers: [FacebookAccountsService],
  controllers: [FacebookAccountsController],
  exports: [FacebookAccountsService],
})
export class FacebookAccountsModule {}
