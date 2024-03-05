import {
  BadRequestException,
  Body,
  Controller,
  Headers,
  HttpCode,
  HttpStatus,
  Logger,
  Post,
  Req,
  Res,
} from "@nestjs/common";
import { CookieOptions, Request, Response } from "express";
import {
  ApiBody,
  ApiConsumes,
  ApiExtraModels,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from "@nestjs/swagger";
import { JwtService } from "@nestjs/jwt";
import {
  ApiAcceptJSONHeader,
  ApiBadRequestGenericResponse,
  ApiInternalServerErrorGenericResponse,
  ApiJsonContentHeader,
  ApiUnauthorizedGenericResponse,
  Auth,
} from "@app/decorators";
import {
  AuthType,
  HeaderAcceptOptions,
  Tag,
  ValidationConstraint,
} from "@app/enums";
import {
  ACCESS_TOKEN_COOKIE_NAME,
  REFRESH_TOKEN_COOKIE_NAME,
} from "@app/constants";
import { AuthenticationService } from "@app/services/authentication.service";
import { RefreshTokenDto } from "@app/dto/refresh-token.dto";
import { extractTokenFromHeader } from "@app/utils";
import { AuthTokensDto } from "@app/dto/auth-tokens.dto";
import { RefreshTokenIdsStorage } from "../storage/refresh-token-ids.storage";
import { GenericValidationError } from "@app/dto/validation-error.dto";

@Controller("authentication")
@ApiTags(Tag.Authentication)
@ApiInternalServerErrorGenericResponse()
export class AuthenticationController {
  logger = new Logger(AuthenticationController.name);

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

  constructor(
    private readonly refreshTokenIdsStorage: RefreshTokenIdsStorage,
    private readonly authService: AuthenticationService,
    private readonly jwtService: JwtService,
  ) {}

  @Post("logout")
  @HttpCode(HttpStatus.OK)
  @Auth(AuthType.Bearer, AuthType.Cookie)
  @ApiOperation({ summary: "Logout", operationId: "logout" })
  @ApiOkResponse({ description: "Logout successful" })
  @ApiUnauthorizedGenericResponse()
  async logout(
    @Req() request: Request,
    @Res() response: Response,
  ): Promise<void> {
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

  @Post("refresh")
  @Auth(AuthType.None)
  @HttpCode(HttpStatus.OK)
  @ApiExtraModels(AuthTokensDto)
  @ApiConsumes(HeaderAcceptOptions.Default, HeaderAcceptOptions.JSON)
  @ApiBody({
    type: RefreshTokenDto,
    required: false,
    description: "Refresh token",
  })
  @ApiJsonContentHeader()
  @ApiAcceptJSONHeader()
  @ApiOperation({ summary: "Renew access tokens", operationId: "renewTokens" })
  @ApiBadRequestGenericResponse()
  @ApiOkResponse({
    description: "Access tokens renewed",
    content: {
      [HeaderAcceptOptions.Default]: {},
      [HeaderAcceptOptions.JSON]: {
        schema: {
          $ref: "#/components/schemas/AuthTokensDto",
        },
      },
    },
  })
  async renewTokens(
    @Req() request: Request,
    @Res() response: Response,
    @Body() refreshTokenDto?: RefreshTokenDto,
    @Headers("content-type") contentType?: HeaderAcceptOptions,
    @Headers("accept") accept?: HeaderAcceptOptions,
  ) {
    let refreshToken: string | undefined;
    if (contentType === HeaderAcceptOptions.JSON) {
      refreshToken = refreshTokenDto?.refreshToken;
    } else {
      refreshToken = request.signedCookies[REFRESH_TOKEN_COOKIE_NAME];
    }
    if (!refreshToken) {
      throw new BadRequestException(
        GenericValidationError.new(
          "refreshToken",
          "Refresh token is required",
          ValidationConstraint.IsNotEmpty,
        ),
      );
    }

    let tokens: AuthTokensDto;
    try {
      tokens = await this.authService.refreshToken({ refreshToken });
    } catch (e) {
      throw new BadRequestException(
        GenericValidationError.new(
          "refreshToken",
          "Invalid refresh token",
          ValidationConstraint.IsInvalid,
        ),
      );
    }

    if (accept === HeaderAcceptOptions.JSON) {
      return response.json(tokens);
    }

    const cookieOptions: CookieOptions = {
      httpOnly: true,
      signed: true,
      secure: true,
      sameSite: false,
    };

    response.cookie(
      ACCESS_TOKEN_COOKIE_NAME,
      tokens.accessToken,
      cookieOptions,
    );
    response.cookie(
      REFRESH_TOKEN_COOKIE_NAME,
      tokens.refreshToken,
      cookieOptions,
    );
    return response.end();
  }
}
