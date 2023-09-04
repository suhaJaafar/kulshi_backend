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
} from '@nestjs/common';
import { Auth } from '../decorators/auth.decorator';
import { AuthType } from '../enums';
import { CookieOptions, Request, Response } from 'express';
import {
  ApiBadRequestResponse,
  ApiBody,
  ApiConsumes,
  ApiCookieAuth,
  ApiHeaders,
  ApiOkResponse,
  ApiOperation,
  ApiProduces,
  ApiTags,
} from '@nestjs/swagger';
import { RefreshTokenIdsStorage } from './refresh-token-ids.storage/refresh-token-ids.storage';
import {
  ACCESS_TOKEN_COOKIE_NAME,
  REFRESH_TOKEN_COOKIE_NAME,
} from '../iam.constants';
import { AuthenticationService } from './authentication.service';
import { JwtService } from '@nestjs/jwt';
import { RefreshTokenDto } from './dto/refresh-token.dto';
import { HeaderAcceptOptions } from '../../common/enums';

@Controller('authentication')
@ApiCookieAuth()
@ApiTags('Authentication')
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

  @Post('logout')
  @Auth(AuthType.None)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Logout', operationId: 'logout' })
  @ApiBadRequestResponse({ description: 'User not found in the cookie' })
  @ApiOkResponse({ description: 'User logged out successfully' })
  async logout(@Req() request: Request, @Res() response: Response) {
    const accessToken = request.signedCookies[ACCESS_TOKEN_COOKIE_NAME];
    const userTicket = this.jwtService.decode(accessToken);
    if (userTicket !== null && typeof userTicket !== 'string') {
      await this.refreshTokenIdsStorage.invalidate(userTicket.sub);
    } else {
      throw new BadRequestException();
    }
    response.cookie(ACCESS_TOKEN_COOKIE_NAME, '', this.expiredCookieOptions);
    response.cookie(REFRESH_TOKEN_COOKIE_NAME, '', this.expiredCookieOptions);
    response.end();
  }

  @Post('refresh')
  @Auth(AuthType.None)
  @HttpCode(HttpStatus.OK)
  @ApiBody({
    type: RefreshTokenDto,
    required: false,
    description: 'Refresh token',
  })
  @ApiHeaders([
    {
      name: 'content-type',
      enum: HeaderAcceptOptions,
      required: false,
      description:
        "Use `application/json` if you're sending the refresh token in the request body",
    },
    {
      name: 'accept',
      enum: HeaderAcceptOptions,
      required: false,
      description:
        "Use `application/json` if you're expecting the tokens in the response body",
    },
  ])
  @ApiConsumes('*/*', HeaderAcceptOptions.JSON)
  @ApiProduces('*/*', HeaderAcceptOptions.JSON)
  @ApiOperation({ summary: 'Renew access tokens', operationId: 'renewTokens' })
  @ApiBadRequestResponse({ description: 'User not found in the cookie' })
  @ApiOkResponse({ description: 'Tokens renewed successfully' })
  async renewTokens(
    @Req() request: Request,
    @Res() response: Response,
    @Body() refreshTokenDto?: RefreshTokenDto,
    @Headers('content-type') contentType?: HeaderAcceptOptions,
    @Headers('accept') accept?: HeaderAcceptOptions,
  ) {
    let refreshToken: string | undefined;
    if (contentType === HeaderAcceptOptions.JSON) {
      refreshToken = refreshTokenDto?.refreshToken;
    } else {
      refreshToken = request.signedCookies[REFRESH_TOKEN_COOKIE_NAME];
    }
    if (!refreshToken) {
      throw new BadRequestException("Refresh token wasn't provided");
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
