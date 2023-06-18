import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  OnModuleInit,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { OAuth2Client } from 'google-auth-library';
import { AuthenticationService } from '../authentication.service';
import { IdentityService } from '../../identity/identity.service';
import { UserRole } from '../../../users/enums';
import { User } from '../../../users/entities/user.entity';

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

@Injectable()
export class GoogleAuthenticationService implements OnModuleInit {
  private oauthClient: OAuth2Client;

  constructor(
    private readonly configService: ConfigService,
    private readonly authService: AuthenticationService,
    private readonly identityService: IdentityService,
  ) {}

  onModuleInit() {
    const clientId = this.configService.get<string>('GOOGLE_CLIENT_ID');
    const clientSecret = this.configService.get<string>('GOOGLE_CLIENT_SECRET');
    this.oauthClient = new OAuth2Client(clientId, clientSecret);
  }

  async authenticate(token: string, role?: UserRole): Promise<AuthTokens> {
    try {
      const loginTicket = await this.oauthClient.verifyIdToken({
        idToken: token,
      });

      const { sub: googleId } = loginTicket.getPayload() || {};
      if (!googleId) throw new BadRequestException();

      let userToAuthenticate: User;

      const existingUser = await this.identityService.findUserByGoogleId(
        googleId,
      );

      if (existingUser) {
        userToAuthenticate = existingUser;
      } else {
        userToAuthenticate =
          await this.identityService.createUserWithGoogleAccount(loginTicket);
      }

      if (role && !userToAuthenticate?.roles.includes(role)) {
        throw new ForbiddenException();
      }

      return this.authService.generateTokens(userToAuthenticate);
    } catch (err) {
      const pgUniqueViolationCode = '23505';
      console.log(err);
      if (err.code === pgUniqueViolationCode) {
        throw new ConflictException();
      } else if (err instanceof ForbiddenException) {
        throw err;
      }
      throw new UnauthorizedException();
    }
  }
}
