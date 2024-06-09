import { Module } from "@nestjs/common";
import { FacebookModule } from "@app/vendors/facebook";
import { GoogleAccountsModule } from "./google-accounts.module";
import { AppleAccountsModule } from "./apple-accounts.module";

@Module({
  imports: [FacebookModule, GoogleAccountsModule, AppleAccountsModule],
  exports: [FacebookModule, GoogleAccountsModule, AppleAccountsModule],
})
export class AccountsModule {}
