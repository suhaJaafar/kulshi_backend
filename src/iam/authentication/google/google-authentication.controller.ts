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
import { AuthTokensDto } from './dto/auth-tokens.dto';

@Auth(AuthType.None)
@Controller('authentication/google')
@ApiTags('Authentication')
export class GoogleAuthenticationController {
  private readonly adminPanelURL: string;
  private readonly backendURL: string;

  constructor(
    private readonly googleAuthService: GoogleAuthenticationService,
    private readonly configService: ConfigService,
  ) {
    this.adminPanelURL = this.configService.getOrThrow('PLATFORM_ADMIN_PANEL');
    this.backendURL = this.configService.getOrThrow('PLATFORM_BACKEND');
  }

  @Post('signup')
  @ApiOperation({
    summary: 'Signup with Google',
    operationId: 'signupWithGoogle',
  })
  @ApiOkResponse({ type: AuthTokensDto })
  @ApiBadRequestResponse()
  @ApiConflictResponse()
  @ApiUnauthorizedResponse()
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
    const adminPanelURL = this.adminPanelURL;
    const tokens = await this.googleAuthService.createAccount(
      tokenDto.token,
      getRestrictedRoles(request, adminPanelURL),
    );
    const backendURL = this.backendURL;
    return returnTokensInPreferredFormat(accept, tokens, response, backendURL);
  }

  @HttpCode(HttpStatus.OK)
  @Post('login')
  @ApiOperation({
    summary: 'Login with Google',
    operationId: 'loginWithGoogle',
  })
  @ApiOkResponse({ type: AuthTokensDto })
  @ApiBadRequestResponse()
  @ApiConflictResponse()
  @ApiUnauthorizedResponse()
  @ApiBody({ type: GoogleTokenDto })
  @ApiHeader({
    name: 'accept',
    enum: HeaderAcceptOptions,
    required: false,
    description: 'Using `application/json` will return the tokens in the body',
  })
  async loginWithGoogle(
    @Body() tokenDto: GoogleTokenDto,
    @Headers('accept') accept: HeaderAcceptOptions,
    @Req() request: Request,
    @Res() response: Response,
  ): Promise<Response> {
    const adminPanelURL = this.adminPanelURL;
    const tokens = await this.googleAuthService.authenticateWithGoogle(
      tokenDto.token,
      getRestrictedRoles(request, adminPanelURL),
    );
    const backendURL = this.backendURL;
    return returnTokensInPreferredFormat(accept, tokens, response, backendURL);
  }
}
