import { Module } from "@nestjs/common";
import { FacebookModule } from "@app/vendors/facebook";
import { GoogleAccountsModule } from "./google-accounts.module";

@Module({
  imports: [FacebookModule, GoogleAccountsModule],
  exports: [FacebookModule, GoogleAccountsModule],
})
export class AccountsModule {}
