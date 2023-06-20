import {
  Body,
  Controller,
  Headers,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  Res,
} from '@nestjs/common';
import { GoogleAuthenticationService } from './google-authentication.service';
import { GoogleTokenDto } from './dto/google-token.dto';
import {
  ApiBadRequestResponse,
  ApiBody,
  ApiConflictResponse,
  ApiHeader,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { Auth } from '../../decorators/auth.decorator';
import { AuthType } from '../../enums';
import { CookieOptions, Request, Response } from 'express';
import {
  ACCESS_TOKEN_COOKIE_NAME,
  REFRESH_TOKEN_COOKIE_NAME,
} from '../../iam.constants';
import { ConfigService } from '@nestjs/config';
import { UserRole } from '../../../users/enums';

@Auth(AuthType.None)
@Controller('authentication/google')
@ApiTags('Authentication')
export class GoogleAuthenticationController {
  constructor(
    private readonly googleAuthService: GoogleAuthenticationService,
    private readonly configService: ConfigService,
  ) {}

  @HttpCode(HttpStatus.OK)
  @Post()
  @ApiOperation({
    summary: 'Authenticate with Google',
    operationId: 'authenticateWithGoogle',
  })
  @ApiOkResponse({ description: 'User logged in with Google successfully' })
  @ApiBadRequestResponse({ description: 'Invalid request body' })
  @ApiConflictResponse({ description: 'User already exists' })
  @ApiUnauthorizedResponse({ description: 'Invalid Google token' })
  @ApiBody({ type: GoogleTokenDto })
  @ApiHeader({
    name: 'accept',
    required: false,
    example: 'application/json',
    description: 'Using `application/json` will return the tokens in the body',
  })
  async authenticateWithGoogle(
    @Body() tokenDto: GoogleTokenDto,
    @Res() response: Response,
    @Req() request: Request,
    @Headers('accept') accept: string,
  ) {
    const isAdminPanel =
      request.headers['origin'] ===
      this.configService.getOrThrow('PLATFORM_ADMIN_PANEL');

    const tokens = await this.googleAuthService.authenticate(
      tokenDto.token,
      isAdminPanel ? UserRole.ADMIN : undefined,
    );
    if (accept === 'application/json') {
      return response.json(tokens).end();
    }

    const backendURL = this.configService.getOrThrow('PLATFORM_BACKEND');

    const cookieOptions: CookieOptions = {
      httpOnly: true,
      signed: true,
      secure: backendURL.startsWith('https://'),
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
