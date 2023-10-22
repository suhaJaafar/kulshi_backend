import {
  BadRequestException,
  Body,
  Controller,
  Headers,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  Res,
} from "@nestjs/common";
import { Auth } from "../decorators/auth.decorator";
import { AuthType } from "../enums";
import { CookieOptions, Request, Response } from "express";
import {
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiCookieAuth,
  ApiExtraModels,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from "@nestjs/swagger";
import { RefreshTokenIdsStorage } from "./refresh-token-ids.storage/refresh-token-ids.storage";
import {
  ACCESS_TOKEN_COOKIE_NAME,
  REFRESH_TOKEN_COOKIE_NAME,
} from "../iam.constants";
import { AuthenticationService } from "./authentication.service";
import { JwtService } from "@nestjs/jwt";
import { RefreshTokenDto } from "./dto/refresh-token.dto";
import { HeaderAcceptOptions } from "../../common/enums";
import { extractTokenFromHeader } from "../../common/utils/access-token.util";
import { ApiUnauthorizedGenericResponse } from "../../common/decorators/api-unauthorized-generic.decorator";
import { ApiBadRequestGenericResponse } from "../../common/decorators/api-bad-request-generic-response.decorator";
import { ApiAcceptJSONHeader } from "../../common/decorators/api-accept-json-header.decorator";
import { ApiJsonContentHeader } from "../../common/decorators/api-json-content-header.decorator";
import { AuthTokensDto } from "./dto/auth-tokens.dto";

@Controller("authentication")
@ApiTags("Authentication")
export class AuthenticationController {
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
  @ApiCookieAuth()
  @ApiBearerAuth()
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
  @ApiBadRequestGenericResponse({ in: ["params"] })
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
        "Could not find refresh token in the request",
      );
    }

    const tokens = await this.authService.refreshToken({ refreshToken });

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
