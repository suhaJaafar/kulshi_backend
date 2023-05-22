import { Module } from '@nestjs/common';
import { User } from '../users/entities/user.entity';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtModule } from '@nestjs/jwt';
import jwtConfig from './configs/jwt.config';
import { AuthenticationService } from './authentication/authentication.service';
import { HashingService } from './hashing/hashing.service';
import { BcryptService } from './hashing/bcrypt.service';
import { ConfigModule } from '@nestjs/config';
import { GoogleAuthenticationService } from './authentication/google/google-authentication.service';
import { GoogleAuthenticationController } from './authentication/google/google-authentication.controller';
import { GoogleAccount } from '../accounts/google-accounts/entities/google-account.entity';
import { IdentityService } from './identity/identity.service';
import { PhoneAccount } from '../accounts/phone-accounts/entities/phone-account.entity';
import { RefreshTokenIdsStorage } from './authentication/refresh-token-ids.storage/refresh-token-ids.storage';
import { APP_GUARD } from '@nestjs/core';
import { AuthenticationGuard } from './authentication/guards/authentication/authentication.guard';
import { AccessTokenGuard } from './guards/access-token/access-token.guard';

@Module({
  imports: [
    TypeOrmModule.forFeature([User, GoogleAccount, PhoneAccount]),
    JwtModule.registerAsync(jwtConfig.asProvider()),
    ConfigModule.forFeature(jwtConfig),
  ],
  providers: [
    AuthenticationService,
    BcryptService,
    { provide: HashingService, useClass: BcryptService },
    { provide: APP_GUARD, useClass: AuthenticationGuard },
    GoogleAuthenticationService,
    IdentityService,
    RefreshTokenIdsStorage,
    AccessTokenGuard,
  ],
  controllers: [GoogleAuthenticationController],
})
export class IamModule {}
