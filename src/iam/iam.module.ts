import { Module } from '@nestjs/common';
import { User } from '../users/entities/user.entity';
import { GoogleAccount } from '../accounts/google-accounts/entities/google-account.entity';
import { PhoneAccount } from '../accounts/phone-accounts/entities/phone-account.entity';
import { KulImage } from '../images/entities/kul-image.entity';
import { TypeOrmModule } from '@nestjs/typeorm';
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

@Module({
  imports: [
    TypeOrmModule.forFeature([User, GoogleAccount, PhoneAccount, KulImage]),
    JwtModule.registerAsync(jwtConfig.asProvider()),
    ConfigModule.forFeature(jwtConfig),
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
  ],
  controllers: [GoogleAuthenticationController, AuthenticationController],
  exports: [IdentityService],
})
export class IamModule {}
