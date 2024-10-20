import {
  BadRequestException,
  ConflictException,
  Injectable,
  Logger,
  NotAcceptableException,
  NotFoundException,
  OnModuleInit,
  UnauthorizedException,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { TokenPayload } from "google-auth-library";
import { isJWT } from "class-validator";
import { AuthenticationService } from "@app/services/authentication.service";
import {
  ImageOwnerType,
  UserGender,
  UserRole,
  ValidationConstraint,
} from "@app/enums";
import { User } from "@app/entities/user.entity";
import { GoogleAccount } from "@app/entities/google-account.entity";
import { KulImage } from "@app/entities/kul-image.entity";
import { GoogleAccountsService } from "@app/services/google-accounts.service";
import { restrictUserAccessToRoles } from "@app/utils";
import { AuthTokensDto } from "@app/dto/auth-tokens.dto";
import { UsersService } from "@app/services/users.service";
import { GoogleService } from "@app/vendors/google";
import { DbTransactionService } from "@app/services/db-transaction.service";
import { GenericValidationError } from "@app/dto/validation-error.dto";

@Injectable()
export class GoogleAuthenticationService implements OnModuleInit {
  private readonly logger = new Logger(GoogleAuthenticationService.name);
  private superUsers: string[];

  constructor(
    private readonly configService: ConfigService,
    private readonly authService: AuthenticationService,
    private readonly dbTransactionService: DbTransactionService,
    private readonly googleAccountsService: GoogleAccountsService,
    private readonly usersService: UsersService,
    private readonly googleService: GoogleService,
  ) {}

  onModuleInit() {
    this.superUsers = this.configService
      .getOrThrow<string>("SUPER_USERS")
      .split(",")
      .map((email) => email.trim());
  }

  /**
   * Creates a new User and Google account
   * @param token Google authentication token
   * @param frontendUrl Frontend URL
   */
  async signUpWithGoogle(token: string, frontendUrl?: string): Promise<User> {
    const payload = await this.extractPayloadFromTicket(token, frontendUrl);

    const {
      sub: googleId,
      email = "",
      given_name: givenName = "",
      family_name: familyName = "",
      picture,
    } = payload;

    const existingAccount =
      await this.googleAccountsService.findOneByGoogleId(googleId);
    if (existingAccount) throw new ConflictException("Account already exists");

    if (email) {
      const userWithSameEmail = await this.usersService.findOneByEmail(email);
      if (userWithSameEmail) {
        throw new ConflictException("User with same email already exists");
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
        gender: UserGender.None,
      });

      // Create an image if it exists
      if (picture) {
        userToSave.image = KulImage.create({
          url: picture,
          ownerType: ImageOwnerType.User,
        });
      }

      // Set roles
      if (this.superUsers?.includes(email)) {
        userToSave.roles = [UserRole.User, UserRole.Admin, UserRole.SuperUser];
      } else {
        userToSave.roles = [UserRole.User];
      }

      return await runner.manager.save(User, userToSave);
    });
  }

  async signInWithGoogle(
    token: string,
    frontendUrl?: string,
    restrictToRoles?: UserRole[],
  ): Promise<AuthTokensDto> {
    const payload = await this.extractPayloadFromTicket(token, frontendUrl);

    const account = await this.googleAccountsService.findOneByGoogleId(
      payload.sub,
      ["user"],
    );

    if (!account?.user) {
      throw new BadRequestException(
        GenericValidationError.errorFrom({
          property: "token",
          message: "Account does not exist",
          constraint: ValidationConstraint.Exists,
        }),
      );
    }
    restrictUserAccessToRoles(account.user, restrictToRoles);

    return this.authService.generateTokens(account.user);
  }

  async linkGoogleToUser(
    token: string,
    activeUser: ActiveUserData,
    frontendUrl?: string,
  ): Promise<User> {
    const user = await this.usersService.findOneById(activeUser.sub, {
      relations: {
        googleAccount: true,
        facebookAccount: true,
      },
    });
    if (!user) throw new UnauthorizedException();

    if (user.googleAccount) {
      throw new ConflictException("User already has a google account linked");
    }

    const payload = await this.extractPayloadFromTicket(token, frontendUrl);
    const { sub: googleId, email = "", picture } = payload;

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
      throw new NotFoundException("User does not have a google account linked");
    }

    if (!user.facebookAccount && !user.phoneNumber) {
      throw new NotAcceptableException(
        "This account cannot be unlinked because it is the only authentication option linked to this user",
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
   * @param {string} frontendUrl Frontend URL
   * @returns TokenPayload
   */
  private async extractPayloadFromTicket(
    token: string,
    frontendUrl?: string,
  ): Promise<TokenPayload> {
    try {
      let idToken: string = token;
      if (!isJWT(token)) {
        idToken = await this.googleService
          .getTokenByCode(token, frontendUrl)
          .then((r) => r.tokens.id_token ?? "");
        if (!idToken) throw new UnauthorizedException("Invalid Google code");
      }

      const loginTicket = await this.googleService.verifyIdToken(
        idToken,
        frontendUrl,
      );
      const payload = loginTicket.getPayload();
      if (!payload) throw new Error();
      return payload;
    } catch (error) {
      this.logger.error(JSON.stringify(error.response?.data ?? error));
      throw new UnauthorizedException("Invalid Google token");
    }
  }
}
