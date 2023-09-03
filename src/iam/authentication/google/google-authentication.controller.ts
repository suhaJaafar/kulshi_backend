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
import {
  AuthTokens,
  GoogleAuthenticationService,
} from './google-authentication.service';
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

  @Post('create')
  @ApiOperation({
    summary: 'Create an account with Google',
    operationId: 'createAccountWithGoogle',
  })
  @ApiOkResponse({ description: 'User created with Google successfully' })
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
  async createAccountWithGoogle(
    @Body() tokenDto: GoogleTokenDto,
    @Headers('accept') accept: string,
    @Req() request: Request,
    @Res() response: Response,
  ): Promise<AuthTokens | void> {
    const tokens = await this.googleAuthService.createAccount(
      tokenDto.token,
      this.getRestrictedRoles(request),
    );

    this.returnTokensInPreferredFormat(accept, tokens, response);
  }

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
    @Headers('accept') accept: string,
    @Req() request: Request,
    @Res() response: Response,
  ): Promise<AuthTokens | void> {
    const tokens = await this.googleAuthService.authenticateWithGoogle(
      tokenDto.token,
      this.getRestrictedRoles(request),
    );
    this.returnTokensInPreferredFormat(accept, tokens, response);
  }

  private getRestrictedRoles(request: Request): UserRole[] | undefined {
    const isAdminPanel =
      request.headers['origin'] ===
      this.configService.getOrThrow('PLATFORM_ADMIN_PANEL');

    if (isAdminPanel) return [UserRole.ADMIN];
    return undefined;
  }

  private returnTokensInPreferredFormat(
    accept: string,
    tokens: AuthTokens,
    response: Response,
  ) {
    if (accept === 'application/json') return response.json(tokens).end();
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
