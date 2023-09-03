import {
  ConflictException,
  ForbiddenException,
  Injectable,
  OnModuleInit,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { OAuth2Client, TokenPayload } from 'google-auth-library';
import { AuthenticationService } from '../authentication.service';
import { UserRole } from '../../../users/enums';
import { User } from '../../../users/entities/user.entity';
import { GoogleAccount } from '../../accounts/google-accounts/entities/google-account.entity';
import { KulImage } from '../../../images/entities/kul-image.entity';
import { ImageOwnerType } from '../../../images/enums';
import { DbTransactionService } from '../../../common/services/db-transaction';
import { GoogleAccountsService } from '../../accounts/google-accounts/google-accounts.service';

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

@Injectable()
export class GoogleAuthenticationService implements OnModuleInit {
  private oauthClient: OAuth2Client;
  private superUsers: string[];

  constructor(
    private readonly configService: ConfigService,
    private readonly authService: AuthenticationService,
    private readonly dbTransactionService: DbTransactionService,
    private readonly googleAccountsService: GoogleAccountsService,
  ) {}

  onModuleInit() {
    const clientId = this.configService.get<string>('GOOGLE_CLIENT_ID');
    const clientSecret = this.configService.get<string>('GOOGLE_CLIENT_SECRET');
    this.oauthClient = new OAuth2Client(clientId, clientSecret);
    this.superUsers = this.configService
      .getOrThrow<string>('SUPER_USERS')
      .split(',')
      .map((email) => email.trim());
  }

  async createAccount(
    token: string,
    restrictToRoles?: UserRole[],
  ): Promise<AuthTokens> {
    const payload = await this.extractPayloadFromTicket(token);

    const {
      sub: googleId,
      email = '',
      given_name: givenName = '',
      family_name: familyName = '',
      picture = '',
      email_verified = false,
    } = payload;

    // Google account already exists
    if (await this.googleAccountsService.findOneByGoogleId(googleId))
      throw new ConflictException('User already exists');

    const createdOrUpdatedUser =
      await this.dbTransactionService.runInTransaction(async (runner) => {
        let user: User | undefined;
        if (email) {
          // Find user with same email
          const userWithSameEmail = await runner.manager.findOne(User, {
            where: { email },
          });
          if (userWithSameEmail) user = userWithSameEmail;
        }

        // Create a new Google account
        const googleAccount = GoogleAccount.create({
          email,
          googleId,
          picture,
          emailVerified: email_verified ? new Date() : undefined,
        });

        if (user) {
          // Links the newly created Google account to the existing user
          user.googleAccount = googleAccount;
        } else {
          // Create a new user
          user = User.create({
            email,
            givenName,
            familyName,
            googleAccount,
          });
          // Create an image if it exists
          if (picture) {
            user.image = KulImage.create({
              url: picture,
              ownerType: ImageOwnerType.USER,
            });
          }
          // Set roles
          if (this.superUsers?.includes(email)) {
            user.roles = [UserRole.USER, UserRole.ADMIN, UserRole.SUPER];
          } else {
            user.roles = [UserRole.USER];
          }
        }

        // Save user
        return await runner.manager.save(user);
      });

    this.restrictAccessToRoles(createdOrUpdatedUser, restrictToRoles);
    return this.authService.generateTokens(createdOrUpdatedUser);
  }

  async authenticateWithGoogle(
    token: string,
    restrictToRoles?: UserRole[],
  ): Promise<AuthTokens> {
    const payload = await this.extractPayloadFromTicket(token);

    const account = await this.googleAccountsService.findOneByGoogleId(
      payload.sub,
      ['user'],
    );

    if (!account?.user) throw new UnauthorizedException();
    this.restrictAccessToRoles(account.user, restrictToRoles);

    return this.authService.generateTokens(account.user);
  }

  private restrictAccessToRoles(
    user: User,
    restrictToRoles?: UserRole[],
  ): void {
    if (
      restrictToRoles &&
      !user.roles.some((r) => restrictToRoles.includes(r))
    ) {
      throw new ForbiddenException('Access denied! Contact administrator');
    }
    return;
  }

  /**
   * Extracts the payload from the Google token
   * @param {string} token Google token
   * @returns TokenPayload
   */
  private async extractPayloadFromTicket(token: string): Promise<TokenPayload> {
    try {
      const loginTicket = await this.oauthClient.verifyIdToken({
        idToken: token,
      });
      const payload = loginTicket.getPayload();
      if (!payload) throw new Error();
      return payload;
    } catch (error) {
      console.error(error);
      throw new UnauthorizedException('Invalid Google token');
    }
  }
}
