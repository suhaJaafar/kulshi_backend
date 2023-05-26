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
import { ApiTags } from '@nestjs/swagger';
import { RefreshTokenIdsStorage } from './refresh-token-ids.storage/refresh-token-ids.storage';
import {
  ACCESS_TOKEN_COOKIE_NAME,
  REFRESH_TOKEN_COOKIE_NAME,
} from '../iam.constants';

@Controller('authentication')
@Auth(AuthType.Cookie)
@ApiTags('Authentication')
export class AuthenticationController {
  constructor(
    private readonly refreshTokenIdsStorage: RefreshTokenIdsStorage,
  ) {}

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

  @Post('logout')
  @HttpCode(HttpStatus.OK)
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
}
