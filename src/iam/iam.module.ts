import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import jwtConfig from './configs/jwt.config';
import { AuthenticationService } from './authentication/authentication.service';
import { HashingService } from './hashing/hashing.service';
import { BcryptService } from './hashing/bcrypt.service';
import { ConfigModule } from '@nestjs/config';
import { GoogleAuthenticationService } from './authentication/google/google-authentication.service';
import { GoogleAuthenticationController } from './authentication/google/google-authentication.controller';
import { IdentityService } from './identity/identity.service';
import { RefreshTokenIdsStorage } from './authentication/refresh-token-ids.storage/refresh-token-ids.storage';
import { APP_GUARD } from '@nestjs/core';
import { AuthenticationGuard } from './authentication/guards/authentication/authentication.guard';
import { AccessTokenGuard } from './guards/access-token/access-token.guard';
import { CookieAuthGuard } from './guards/cookie-auth/cookie-auth.guard';
import { AuthenticationController } from './authentication/authentication.controller';
import { RolesGuard } from './authorization/guards/roles/roles.guard';
import { DbTransactionService } from '../common/services/db-transaction';
import { UsersModule } from '../users/users.module';
import { GoogleAccountsModule } from './accounts/google-accounts/google-accounts.module';
import { PhoneAuthenticationController } from './authentication/phone/phone-authentication.controller';
import { PhoneAuthenticationService } from './authentication/phone/phone-authentication.service';
import { PhoneNumbersModule } from '../phone-numbers/phone-numbers.module';
import { OtpService } from './identity/otp.service';
import {
  TwilioMessagingProvider,
  TwilioVerifyProvider,
} from './providers/twilio/twilio.provider';
import { FacebookAccountsModule } from './accounts/facebook-accounts/facebook-accounts.module';
import { FacebookAuthenticationController } from './authentication/facebook/facebook-authentication.controller';
import { FacebookAuthenticationService } from './authentication/facebook/facebook-authentication.service';
import { FacebookClientProvider } from './providers/facebook/facebook';
import { AccountsController } from './accounts/accounts.controller';

@Module({
  imports: [
    JwtModule.registerAsync(jwtConfig.asProvider()),
    ConfigModule.forFeature(jwtConfig),
    UsersModule,
    GoogleAccountsModule,
    PhoneNumbersModule,
    FacebookAccountsModule,
  ],
  providers: [
    AuthenticationService,
    BcryptService,
    { provide: HashingService, useClass: BcryptService },
    { provide: APP_GUARD, useClass: AuthenticationGuard },
    { provide: APP_GUARD, useClass: RolesGuard },
    GoogleAuthenticationService,
    IdentityService,
    RefreshTokenIdsStorage,
    AccessTokenGuard,
    CookieAuthGuard,
    DbTransactionService,
    PhoneAuthenticationService,
    TwilioVerifyProvider,
    TwilioMessagingProvider,
    FacebookClientProvider,
    OtpService,
    FacebookAuthenticationService,
  ],
  controllers: [
    GoogleAuthenticationController,
    AuthenticationController,
    PhoneAuthenticationController,
    FacebookAuthenticationController,
    AccountsController,
  ],
  exports: [IdentityService, OtpService],
})
export class IamModule {}
