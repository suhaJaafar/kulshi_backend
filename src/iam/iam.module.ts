import { forwardRef, Module } from "@nestjs/common";
import { JwtModule } from "@nestjs/jwt";
import { ConfigModule } from "@nestjs/config";
import { APP_GUARD } from "@nestjs/core";
import { jwtConfig } from "@app/configs";
import { AuthenticationService } from "@app/services/authentication.service";
import { HashingService } from "@app/services/hashing.service";
import { BcryptService } from "@app/services/bcrypt.service";
import { GoogleAuthenticationService } from "@app/services/google-authentication.service";
import { IdentityService } from "@app/services/identity.service";
import {
  AccessTokenGuard,
  AuthenticationGuard,
  CookieAuthGuard,
  RolesGuard,
} from "@app/guards";
import { DbTransactionService } from "@app/services/db-transaction.service";
import { PhoneAuthenticationService } from "@app/services/phone-authentication.service";
import { FacebookAuthenticationService } from "@app/services/facebook-authentication.service";
import { FacebookModule } from "@app/vendors/facebook";
import { RedisModule } from "@app/vendors/redis";
import { GoogleModule } from "@app/vendors/google";
import { UsersModule } from "../users/users.module";
import { PhoneNumbersModule } from "../phone-numbers/phone-numbers.module";
import { GoogleAccountsModule } from "../accounts/google-accounts.module";
import { FacebookAccountsModule } from "../accounts/facebook-accounts.module";
import { GoogleAuthenticationController } from "./controllers/google-authentication.controller";
import { PhoneAuthenticationController } from "./controllers/phone-authentication.controller";
import { AuthenticationController } from "./controllers/authentication.controller";
import { FacebookAuthenticationController } from "./controllers/facebook-authentication.controller";
import { AccountsController } from "../accounts/controllers/accounts.controller";
import { MessagingModule } from "../messaging/messaging.module";
import { AppleAccountsModule } from "../accounts/apple-accounts.module";
import { AppleAuthenticationController } from "./controllers/apple-authentication.controller";
import { AppleAuthenticationService } from "@app/services/apple-authentication.service";
import { TypeOrmModule } from "@nestjs/typeorm";
import { PhoneNumber } from "@app/entities/phone-number.entity";

@Module({
  imports: [
    JwtModule.registerAsync(jwtConfig.asProvider()),
    ConfigModule.forFeature(jwtConfig),
    TypeOrmModule.forFeature([PhoneNumber]),
    forwardRef(() => UsersModule),
    GoogleAccountsModule,
    PhoneNumbersModule,
    FacebookModule,
    FacebookAccountsModule,
    AppleAccountsModule,
    RedisModule,
    GoogleModule,
    MessagingModule,
  ],
  providers: [
    AuthenticationService,
    BcryptService,
    { provide: HashingService, useClass: BcryptService },
    { provide: APP_GUARD, useClass: AuthenticationGuard },
    { provide: APP_GUARD, useClass: RolesGuard },
    GoogleAuthenticationService,
    IdentityService,
    AccessTokenGuard,
    CookieAuthGuard,
    DbTransactionService,
    PhoneAuthenticationService,
    FacebookAuthenticationService,
    AppleAuthenticationService,
  ],
  controllers: [
    GoogleAuthenticationController,
    AuthenticationController,
    PhoneAuthenticationController,
    FacebookAuthenticationController,
    AccountsController,
    AppleAuthenticationController,
  ],
  exports: [IdentityService, AuthenticationService],
})
export class IamModule {}
