import {
  BadRequestException,
  ConflictException,
  Injectable,
  InternalServerErrorException,
  Logger,
  OnModuleInit,
  UnauthorizedException,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { AuthenticationService } from "@app/services/authentication.service";
import {
  ImageOwnerType,
  UserGender,
  UserRole,
  ValidationConstraint,
} from "@app/enums";
import { User } from "@app/entities/user.entity";
import { FacebookAccount } from "@app/entities/facebook-account.entity";
import { KulImage } from "@app/entities/kul-image.entity";
import { FacebookAccountsService } from "@app/services/facebook-accounts.service";
import { restrictUserAccessToRoles } from "@app/utils";
import { AuthTokensDto } from "@app/dto/auth-tokens.dto";
import { UsersService } from "@app/services/users.service";
import { DbTransactionService } from "@app/services/db-transaction.service";
import { FacebookService } from "@app/vendors/facebook";
import { GenericValidationError } from "@app/dto/validation-error.dto";

@Injectable()
export class FacebookAuthenticationService implements OnModuleInit {
  private readonly logger = new Logger(FacebookAuthenticationService.name);
  private superUsers: string[];

  constructor(
    private readonly configService: ConfigService,
    private readonly authService: AuthenticationService,
    private readonly dbTransactionService: DbTransactionService,
    private readonly facebookAccountsService: FacebookAccountsService,
    private readonly usersService: UsersService,
    private readonly facebookService: FacebookService,
  ) {}

  onModuleInit() {
    this.superUsers = this.configService
      .getOrThrow<string>("SUPER_USERS")
      .split(",")
      .map((email) => email.trim());
  }

  /**
   * Creates a new User and Facebook account
   * @param token Facebook authentication token
   */
  async signUpWithFacebook(token: string): Promise<User> {
    const payload = await this.extractPayloadFromTicket(token);

    const {
      id: facebookId,
      email = "",
      first_name: givenName = "",
      last_name: familyName = "",
      picture,
    } = payload;

    const existingAccount =
      await this.facebookAccountsService.findOneByFacebookId(facebookId);
    if (existingAccount) throw new ConflictException("Account already exists");

    if (email) {
      const userWithSameEmail = await this.usersService.findOneByEmail(email);
      if (userWithSameEmail) {
        throw new ConflictException("User with same email already exists");
      }
    }

    return await this.dbTransactionService.runInTransaction(async (runner) => {
      // Create a new Facebook account
      const facebookAccount = FacebookAccount.create({
        email,
        facebookId,
        picture: picture?.data?.url,
        emailVerified: email ? new Date() : undefined,
      });

      // Creating a new user
      const userToSave = User.create({
        givenName,
        familyName,
        email,
        facebookAccount,
        gender: UserGender.None,
      });

      // Assign gender, if it exists
      if (payload.gender) {
        userToSave.gender =
          payload.gender === "male" ? UserGender.Male : UserGender.Female;
      }

      // Create an image if it exists
      if (picture?.data?.url) {
        userToSave.image = KulImage.create({
          url: picture.data.url,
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

  async signInWithFacebook(
    token: string,
    restrictToRoles?: UserRole[],
  ): Promise<AuthTokensDto> {
    const payload = await this.extractPayloadFromTicket(token);

    const account = await this.facebookAccountsService.findOneByFacebookId(
      payload.id,
      ["user"],
    );

    if (!account?.user)
      throw new BadRequestException(
        GenericValidationError.errorFrom({
          property: "token",
          message: "Account does not exist",
          constraint: ValidationConstraint.Exists,
        }),
      );
    restrictUserAccessToRoles(account.user, restrictToRoles);

    return this.authService.generateTokens(account.user);
  }

  async linkFacebookToUser(
    token: string,
    activeUser: ActiveUserData,
  ): Promise<User> {
    const user = await this.usersService.findOneById(activeUser.sub, {
      relations: {
        facebookAccount: true,
        googleAccount: true,
      },
    });
    if (!user) throw new UnauthorizedException();

    if (user.facebookAccount) {
      throw new ConflictException("User already has a facebook account linked");
    }

    const payload = await this.extractPayloadFromTicket(token);
    const { id: facebookId, email = "", picture } = payload;

    return await this.dbTransactionService.runInTransaction(async (runner) => {
      user.facebookAccount = FacebookAccount.create({
        email,
        facebookId,
        picture: picture?.data?.url,
        emailVerified: email ? new Date() : undefined,
      });

      return await runner.manager.save(User, user);
    });
  }

  async unlinkFacebookFromUser(activeUser: ActiveUserData): Promise<User> {
    const user = await this.usersService.findOneById(activeUser.sub, {
      relations: {
        facebookAccount: true,
        googleAccount: true,
        phoneNumber: true,
      },
    });
    if (!user) throw new UnauthorizedException();

    if (!user.facebookAccount) {
      throw new ConflictException(
        "User does not have a facebook account linked",
      );
    }

    if (!user.googleAccount && !user.phoneNumber) {
      throw new ConflictException(
        "This account cannot be unlinked because it is the only authentication option linked to this user",
      );
    }

    return await this.dbTransactionService.runInTransaction(async (runner) => {
      await runner.manager.remove(FacebookAccount, user.facebookAccount);
      user.facebookAccount = undefined;
      return await runner.manager.save(User, user);
    });
  }

  /**
   * Extracts the payload from the Facebook token
   * @param {string} token Facebook token
   * @returns TokenPayload
   */
  private async extractPayloadFromTicket(
    token: string,
  ): Promise<FBPublicProfileResponse> {
    try {
      const response = await this.facebookService.getUserData(token);
      if (!response?.data?.id) {
        throw new InternalServerErrorException(
          "Failed to fetch Facebook Account ID",
        );
      }
      return response?.data;
    } catch (error) {
      this.logger.error(error);
      if (error instanceof InternalServerErrorException) throw error;
      throw new UnauthorizedException("Invalid Facebook token");
    }
  }
}
