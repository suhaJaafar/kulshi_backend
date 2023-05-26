import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  Res,
} from '@nestjs/common';
import { GoogleAuthenticationService } from './google-authentication.service';
import { GoogleTokenDto } from './dto/google-token.dto';
import { ApiTags } from '@nestjs/swagger';
import { Auth } from '../../decorators/auth.decorator';
import { AuthType } from '../../enums';
import { CookieOptions, Response } from 'express';
import {
  ACCESS_TOKEN_COOKIE_NAME,
  REFRESH_TOKEN_COOKIE_NAME,
} from '../../iam.constants';

@Auth(AuthType.None)
@Controller('authentication/google')
@ApiTags('Authentication')
export class GoogleAuthenticationController {
  constructor(
    private readonly googleAuthService: GoogleAuthenticationService,
  ) {}

  @HttpCode(HttpStatus.OK)
  @Post()
  async authenticate(
    @Body() tokenDto: GoogleTokenDto,
    @Res() response: Response,
  ) {
    const tokens = await this.googleAuthService.authenticate(tokenDto.token);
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
