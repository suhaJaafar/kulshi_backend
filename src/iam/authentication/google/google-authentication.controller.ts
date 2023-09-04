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
import { Request, Response } from 'express';
import { ConfigService } from '@nestjs/config';
import { HeaderAcceptOptions } from '../../../common/enums';
import {
  getRestrictedRoles,
  returnTokensInPreferredFormat,
} from '../../utils/tokens';

@Auth(AuthType.None)
@Controller('authentication/google')
@ApiTags('Authentication')
export class GoogleAuthenticationController {
  constructor(
    private readonly googleAuthService: GoogleAuthenticationService,
    private readonly configService: ConfigService,
  ) {}

  @Post('signup')
  @ApiOperation({
    summary: 'Signup with Google',
    operationId: 'signupWithGoogle',
  })
  @ApiOkResponse({ description: 'User created with Google successfully' })
  @ApiBadRequestResponse({ description: 'Invalid request body' })
  @ApiConflictResponse({ description: 'User already exists' })
  @ApiUnauthorizedResponse({ description: 'Invalid Google token' })
  @ApiBody({ type: GoogleTokenDto })
  @ApiHeader({
    name: 'accept',
    enum: HeaderAcceptOptions,
    required: false,
    description: 'Using `application/json` will return the tokens in the body',
  })
  async signupWithGoogle(
    @Body() tokenDto: GoogleTokenDto,
    @Headers('accept') accept: HeaderAcceptOptions,
    @Req() request: Request,
    @Res() response: Response,
  ): Promise<Response> {
    const adminPanelURL = this.configService.getOrThrow('PLATFORM_ADMIN_PANEL');
    const tokens = await this.googleAuthService.createAccount(
      tokenDto.token,
      getRestrictedRoles(request, adminPanelURL),
    );
    const backendURL = this.configService.getOrThrow('PLATFORM_BACKEND');
    return returnTokensInPreferredFormat(accept, tokens, response, backendURL);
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
    enum: HeaderAcceptOptions,
    required: false,
    description: 'Using `application/json` will return the tokens in the body',
  })
  async authenticateWithGoogle(
    @Body() tokenDto: GoogleTokenDto,
    @Headers('accept') accept: HeaderAcceptOptions,
    @Req() request: Request,
    @Res() response: Response,
  ): Promise<Response> {
    const adminPanelURL = this.configService.getOrThrow('PLATFORM_ADMIN_PANEL');
    const tokens = await this.googleAuthService.authenticateWithGoogle(
      tokenDto.token,
      getRestrictedRoles(request, adminPanelURL),
    );
    const backendURL = this.configService.getOrThrow('PLATFORM_BACKEND');
    return returnTokensInPreferredFormat(accept, tokens, response, backendURL);
  }
}
