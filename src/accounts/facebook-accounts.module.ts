import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { FacebookAccountsService } from "@app/services/facebook-accounts.service";
import { FacebookAccount } from "@app/entities/facebook-account.entity";
import { FacebookAccountsController } from "./controllers/facebook-accounts.controller";

@Module({
  imports: [TypeOrmModule.forFeature([FacebookAccount])],
  providers: [FacebookAccountsService],
  controllers: [FacebookAccountsController],
  exports: [FacebookAccountsService],
})
export class FacebookAccountsModule {}
