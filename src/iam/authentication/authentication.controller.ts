import {
  BadRequestException,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  Res,
} from '@nestjs/common';
import { Auth } from '../decorators/auth.decorator';
import { AuthType } from '../enums';
import { CookieOptions, Request, Response } from 'express';
import { ActiveUser } from '../decorators/active-user.decorator';
import { ActiveUserData } from '../interfaces/active-user-data.interface';
import {
  ApiBadRequestResponse,
  ApiCookieAuth,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { RefreshTokenIdsStorage } from './refresh-token-ids.storage/refresh-token-ids.storage';
import {
  ACCESS_TOKEN_COOKIE_NAME,
  REFRESH_TOKEN_COOKIE_NAME,
} from '../iam.constants';
import { AuthenticationService } from './authentication.service';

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
  ) {}

  @Post('logout')
  @Auth(AuthType.Cookie)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Logout', operationId: 'logout' })
  @ApiBadRequestResponse({ description: 'User not found in the cookie' })
  @ApiOkResponse({ description: 'User logged out successfully' })
  async logout(
    @ActiveUser() user: ActiveUserData,
    @Req() request: Request,
    @Res() response: Response,
  ) {
    if (!user) {
      throw new BadRequestException();
    }
    await this.refreshTokenIdsStorage.invalidate(user.sub);
    response.cookie(ACCESS_TOKEN_COOKIE_NAME, '', this.expiredCookieOptions);
    response.cookie(REFRESH_TOKEN_COOKIE_NAME, '', this.expiredCookieOptions);
    response.end();
  }

  @Post('refresh')
  @Auth(AuthType.None)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Renew access tokens', operationId: 'renewTokens' })
  @ApiBadRequestResponse({ description: 'User not found in the cookie' })
  @ApiOkResponse({ description: 'Tokens renewed successfully' })
  async renewTokens(@Req() request: Request, @Res() response: Response) {
    const refreshToken = request.signedCookies[REFRESH_TOKEN_COOKIE_NAME];
    const tokens = await this.authService.refreshToken({ refreshToken });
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
