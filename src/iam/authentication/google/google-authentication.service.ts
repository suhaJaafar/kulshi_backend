import {
  ConflictException,
  Injectable,
  Logger,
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
import { restrictUserAccessToRoles } from '../../utils/tokens';
import { AuthTokensDto } from '../dto/auth-tokens.dto';
import { isJWT } from 'class-validator';
import { UsersService } from '../../../users/users.service';
import { ActiveUserData } from '../../interfaces/active-user-data.interface';

@Injectable()
export class GoogleAuthenticationService implements OnModuleInit {
  private readonly logger = new Logger(GoogleAuthenticationService.name);
  private googleClient: OAuth2Client;
  private superUsers: string[];

  constructor(
    private readonly configService: ConfigService,
    private readonly authService: AuthenticationService,
    private readonly dbTransactionService: DbTransactionService,
    private readonly googleAccountsService: GoogleAccountsService,
    private readonly usersService: UsersService,
  ) {}

  onModuleInit() {
    const clientId = this.configService.get<string>('GOOGLE_CLIENT_ID');
    const clientSecret = this.configService.get<string>('GOOGLE_CLIENT_SECRET');
    const redirectUri = this.configService.get<string>('PLATFORM_ADMIN_PANEL');
    this.googleClient = new OAuth2Client(clientId, clientSecret, redirectUri);
    this.superUsers = this.configService
      .getOrThrow<string>('SUPER_USERS')
      .split(',')
      .map((email) => email.trim());
  }

  /**
   * Creates a new User and Google account
   * @param token Google authentication token
   */
  async signUpWithGoogle(token: string): Promise<User> {
    const payload = await this.extractPayloadFromTicket(token);

    const {
      sub: googleId,
      email = '',
      given_name: givenName = '',
      family_name: familyName = '',
      picture,
    } = payload;

    const existingAccount =
      await this.googleAccountsService.findOneByGoogleId(googleId);
    if (existingAccount) throw new ConflictException('Account already exists');

    if (email) {
      const userWithSameEmail = await this.usersService.findOneByEmail(email);
      if (userWithSameEmail) {
        throw new ConflictException('User with same email already exists');
      }
    }

    return await this.dbTransactionService.runInTransaction(async (runner) => {
      // Create a new Google account
      const googleAccount = GoogleAccount.create({
        email,
        googleId,
        picture,
        emailVerified: email ? new Date() : undefined,
      });

      // Creating a new user
      const userToSave = User.create({
        givenName,
        familyName,
        email,
        googleAccount,
      });

      // Create an image if it exists
      if (picture) {
        userToSave.image = KulImage.create({
          url: picture,
          ownerType: ImageOwnerType.USER,
        });
      }

      // Set roles
      if (this.superUsers?.includes(email)) {
        userToSave.roles = [UserRole.USER, UserRole.ADMIN, UserRole.SUPER];
      } else {
        userToSave.roles = [UserRole.USER];
      }

      return await runner.manager.save(User, userToSave);
    });
  }

  async signInWithGoogle(
    token: string,
    restrictToRoles?: UserRole[],
  ): Promise<AuthTokensDto> {
    const payload = await this.extractPayloadFromTicket(token);

    const account = await this.googleAccountsService.findOneByGoogleId(
      payload.sub,
      ['user'],
    );

    if (!account?.user) throw new UnauthorizedException();
    restrictUserAccessToRoles(account.user, restrictToRoles);

    return this.authService.generateTokens(account.user);
  }

  async linkGoogleToUser(
    token: string,
    activeUser: ActiveUserData,
  ): Promise<User> {
    const user = await this.usersService.findOneById(activeUser.sub, {
      relations: {
        googleAccount: true,
        facebookAccount: true,
      },
    });
    if (!user) throw new UnauthorizedException();

    if (user.googleAccount) {
      throw new ConflictException('User already has a google account linked');
    }

    const payload = await this.extractPayloadFromTicket(token);
    const { sub: googleId, email = '', picture } = payload;

    return await this.dbTransactionService.runInTransaction(async (runner) => {
      user.googleAccount = GoogleAccount.create({
        email,
        googleId,
        picture,
        emailVerified: email ? new Date() : undefined,
      });

      return await runner.manager.save(User, user);
    });
  }

  async unlinkGoogleFromUser(activeUser: ActiveUserData): Promise<User> {
    const user = await this.usersService.findOneById(activeUser.sub, {
      relations: {
        googleAccount: true,
        facebookAccount: true,
        phoneNumber: true,
      },
    });
    if (!user) throw new UnauthorizedException();

    if (!user.googleAccount) {
      throw new ConflictException('User does not have a google account linked');
    }

    if (!user.facebookAccount && !user.phoneNumber) {
      throw new ConflictException(
        'This account cannot be unlinked because it is the only authentication option linked to this user',
      );
    }

    return await this.dbTransactionService.runInTransaction(async (runner) => {
      await runner.manager.remove(GoogleAccount, user.googleAccount);
      user.googleAccount = undefined;
      return await runner.manager.save(User, user);
    });
  }

  /**
   * Extracts the payload from the Google token
   * @param {string} token Google token
   * @returns TokenPayload
   */
  private async extractPayloadFromTicket(token: string): Promise<TokenPayload> {
    try {
      const idToken = isJWT(token)
        ? token
        : await this.googleClient
            .getToken({ code: token })
            .then((r) => r.tokens.id_token);
      if (!idToken) throw new UnauthorizedException('Bingo');
      const loginTicket = await this.googleClient.verifyIdToken({
        idToken,
      });
      const payload = loginTicket.getPayload();
      if (!payload) throw new Error();
      return payload;
    } catch (error) {
      console.log('Captured');
      this.logger.error(JSON.stringify(error.response?.data ?? error));
      throw new UnauthorizedException('Invalid Google token');
    }
  }
}
