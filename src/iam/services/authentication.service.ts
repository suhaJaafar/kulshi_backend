import {
  BadRequestException,
  Inject,
  Injectable,
  Logger,
  UnauthorizedException,
} from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { ConfigType } from "@nestjs/config";
import { randomUUID } from "crypto";
import { User } from "@app/entities/user.entity";
import { jwtConfig as jwtConfiguration } from "@app/configs";
import { RefreshTokenDto } from "@app/dto/refresh-token.dto";
import { UsersService } from "@app/services/users.service";
import { RefreshTokenIdsStorage } from "../storage/refresh-token-ids.storage";
import {
  ACCESS_TOKEN_COOKIE_NAME,
  REFRESH_TOKEN_COOKIE_NAME,
} from "@app/constants";
import { extractTokenFromHeader } from "src/common/utils/access-token.util";
import { CookieOptions, Request, Response } from "express";
import { GenericValidationError } from "@app/dto/validation-error.dto";

@Injectable()
export class AuthenticationService {
  cookieOptions: CookieOptions = {
    httpOnly: true,
    signed: true,
    secure: true,
    sameSite: false,
  };
  expiredCookieOptions: CookieOptions = {
    ...this.cookieOptions,
    maxAge: 0,
    expires: new Date(2000, 1, 1),
  };
  private readonly logger = new Logger(AuthenticationService.name);

  constructor(
    @Inject(jwtConfiguration.KEY)
    private readonly jwtConfig: ConfigType<typeof jwtConfiguration>,
    private readonly jwtService: JwtService,
    private readonly usersService: UsersService,
    private readonly refreshTokenIdsStorage: RefreshTokenIdsStorage,
  ) {}

  async generateTokens(user: User) {
    if (!user) throw new UnauthorizedException();
    const refreshTokenId = randomUUID();
    const [accessToken, refreshToken] = await Promise.all([
      this.signToken<Omit<ActiveUserData, "sub">>(
        user.id,
        this.jwtConfig.accessTokenTtl,
        { roles: user.roles },
      ),
      this.signToken<{ refreshToken: string }>(
        user.id,
        this.jwtConfig.refreshTokenTtl,
        {
          refreshToken: refreshTokenId,
        },
      ),
    ]);
    await this.refreshTokenIdsStorage.insert(user.id, refreshToken);
    return { accessToken, refreshToken };
  }

  async refreshToken(refreshTokenDto: RefreshTokenDto) {
    try {
      const { sub } = await this.jwtService.verifyAsync(
        refreshTokenDto.refreshToken,
        {
          secret: this.jwtConfig.secret,
          audience: this.jwtConfig.audience,
          issuer: this.jwtConfig.issuer,
        },
      );

      const user = await this.usersService.findOneById(sub);
      if (!user) throw new UnauthorizedException();

      const isValid = await this.refreshTokenIdsStorage.validate(
        user.id,
        refreshTokenDto.refreshToken,
      );

      if (isValid) {
        await this.refreshTokenIdsStorage.invalidate(user.id);
      } else {
        throw new Error("Refresh token is invalid");
      }

      return this.generateTokens(user);
    } catch (err) {
      this.logger.error(err);
      throw new BadRequestException(
        GenericValidationError.errorFrom({
          property: "refreshToken",
          message: (err as Error).message,
        }),
      );
    }
  }

  async logout(request: Request, response: Response): Promise<void> {
    const cookieToken = request.signedCookies[ACCESS_TOKEN_COOKIE_NAME];
    const bearerToken = extractTokenFromHeader(request);

    const userTicket = this.jwtService.decode(cookieToken ?? bearerToken);
    if (userTicket !== null && typeof userTicket !== "string") {
      await this.refreshTokenIdsStorage.invalidate(userTicket.sub);
    } else {
      throw new BadRequestException();
    }

    if (cookieToken) {
      response.cookie(ACCESS_TOKEN_COOKIE_NAME, "", this.expiredCookieOptions);
      response.cookie(REFRESH_TOKEN_COOKIE_NAME, "", this.expiredCookieOptions);
      response.header("SameSite", "none");
    }
    response.end();
  }

  async verifyToken(token: string): Promise<ActiveUserData> {
    try {
      const { sub, roles } = await this.jwtService.verifyAsync(token, {
        secret: this.jwtConfig.secret,
        audience: this.jwtConfig.audience,
        issuer: this.jwtConfig.issuer,
      });

      return {
        sub,
        roles,
      };
    } catch (err) {
      this.logger.error(err);
      throw new UnauthorizedException((err as Error).message);
    }
  }

  async getUserFromAuthenticationToken(authToken: string): Promise<User> {
    try {
      const { sub } = await this.jwtService.verifyAsync(authToken, {
        secret: this.jwtConfig.secret,
        audience: this.jwtConfig.audience,
        issuer: this.jwtConfig.issuer,
      });

      const user = await this.usersService.findOneById(sub);

      if (!user) {
        throw new UnauthorizedException("User not found");
      }

      return user;
    } catch (err) {
      this.logger.error(err);
      throw new UnauthorizedException("Invalid token");
    }
  }

  private async signToken<T>(userId: string, expiresIn: number, payload?: T) {
    return await this.jwtService.signAsync(
      {
        sub: userId,
        ...payload,
      },
      {
        audience: this.jwtConfig.audience,
        issuer: this.jwtConfig.issuer,
        secret: this.jwtConfig.secret,
        expiresIn,
      },
    );
  }
}
