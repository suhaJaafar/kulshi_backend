import { Controller, Res } from '@nestjs/common';
import { Auth } from '../decorators/auth.decorator';
import { AuthType } from '../enums';
import {
  ACCESS_TOKEN_COOKIE_NAME,
  REFRESH_TOKEN_COOKIE_NAME,
} from '../iam.constants';
import { CookieOptions, Response } from 'express';

@Controller('authentication')
@Auth(AuthType.None)
export class AuthenticationController {
  cookieOptions: CookieOptions = {
    httpOnly: true,
    signed: true,
    secure: true,
    sameSite: false,
  };

  logout(@Res() response: Response) {
    response.cookie(ACCESS_TOKEN_COOKIE_NAME, '', this.cookieOptions);
    response.cookie(REFRESH_TOKEN_COOKIE_NAME, '', this.cookieOptions);
  }
}
