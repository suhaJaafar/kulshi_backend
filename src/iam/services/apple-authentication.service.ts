import {
  BadRequestException,
  ConflictException,
  Injectable,
  Logger,
  OnModuleInit,
  UnauthorizedException,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { AuthenticationService } from "@app/services/authentication.service";
import { UserGender, UserRole, ValidationConstraint } from "@app/enums";
import { User } from "@app/entities/user.entity";
import { AppleAccount } from "@app/entities/apple-account.entity";
import { AppleAccountsService } from "@app/services/apple-accounts.service";
import { restrictUserAccessToRoles } from "@app/utils";
import { AuthTokensDto } from "@app/dto/auth-tokens.dto";
import { UsersService } from "@app/services/users.service";
import { DbTransactionService } from "@app/services/db-transaction.service";
import verifyAppleToken from "verify-apple-id-token";
import { GenericValidationError } from "@app/dto/validation-error.dto";

@Injectable()
export class AppleAuthenticationService implements OnModuleInit {
  private readonly logger = new Logger(AppleAuthenticationService.name);
  private superUsers: string[];

  constructor(
    private readonly configService: ConfigService,
    private readonly authService: AuthenticationService,
    private readonly dbTransactionService: DbTransactionService,
    private readonly appleAccountsService: AppleAccountsService,
    private readonly usersService: UsersService,
  ) {}

  onModuleInit() {
    this.superUsers = this.configService
      .getOrThrow<string>("SUPER_USERS")
      .split(",")
      .map((email) => email.trim());
  }

  /**
   * Creates a new User and Apple account
   * @param token Apple authentication token
   */
  async signUpWithApple(token: string): Promise<User> {
    const payload = await this.verifyAuthorizationToken(token);

    const {
      sub: appleId,
      email = "",
      givenName = "",
      familyName = "",
    } = payload;

    const existingAccount =
      await this.appleAccountsService.findOneByAppleId(appleId);
    if (existingAccount) throw new ConflictException("Account already exists");

    if (email) {
      const userWithSameEmail = await this.usersService.findOneByEmail(email);
      if (userWithSameEmail) {
        throw new ConflictException("User with same email already exists");
      }
    }

    return await this.dbTransactionService.runInTransaction(async (runner) => {
      // Create a new Apple account
      const appleAccount = AppleAccount.create({
        email,
        appleId,
        emailVerified: email ? new Date() : undefined,
      });

      // Creating a new user
      const userToSave = User.create({
        givenName,
        familyName,
        email,
        appleAccount,
        gender: UserGender.None,
      });

      // Set roles
      if (this.superUsers?.includes(email)) {
        userToSave.roles = [UserRole.User, UserRole.Admin, UserRole.SuperUser];
      } else {
        userToSave.roles = [UserRole.User];
      }

      return await runner.manager.save(User, userToSave);
    });
  }

  async signInWithApple(
    token: string,
    restrictToRoles?: UserRole[],
  ): Promise<AuthTokensDto> {
    const payload = await this.verifyAuthorizationToken(token);

    const account = await this.appleAccountsService.findOneByAppleId(
      payload.sub,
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

  async linkAppleToUser(
    token: string,
    activeUser: ActiveUserData,
  ): Promise<User> {
    const user = await this.usersService.findOneById(activeUser.sub, {
      relations: {
        appleAccount: true,
        googleAccount: true,
      },
    });
    if (!user) throw new UnauthorizedException();

    if (user.appleAccount) {
      throw new ConflictException("User already has a apple account linked");
    }

    const payload = await this.verifyAuthorizationToken(token);
    const { sub: appleId, email = "" } = payload;

    return await this.dbTransactionService.runInTransaction(async (runner) => {
      user.appleAccount = AppleAccount.create({
        email,
        appleId,
        emailVerified: email ? new Date() : undefined,
      });

      return await runner.manager.save(User, user);
    });
  }

  async unlinkAppleFromUser(activeUser: ActiveUserData): Promise<User> {
    const user = await this.usersService.findOneById(activeUser.sub, {
      relations: {
        appleAccount: true,
        googleAccount: true,
        phoneNumber: true,
      },
    });
    if (!user) throw new UnauthorizedException();

    if (!user.appleAccount) {
      throw new ConflictException("User does not have a apple account linked");
    }

    if (!user.googleAccount && !user.phoneNumber) {
      throw new ConflictException(
        "This account cannot be unlinked because it is the only authentication option linked to this user",
      );
    }

    return await this.dbTransactionService.runInTransaction(async (runner) => {
      await runner.manager.remove(AppleAccount, user.appleAccount);
      user.appleAccount = undefined;
      return await runner.manager.save(User, user);
    });
  }

  private async verifyAuthorizationToken(idToken: string) {
    try {
      const clientId = this.configService.getOrThrow("APPLE_CLIENT_ID");
      return await verifyAppleToken({ idToken, clientId });
    } catch (error) {
      this.logger.error(error);
      throw new UnauthorizedException(error.message);
    }
  }
}
