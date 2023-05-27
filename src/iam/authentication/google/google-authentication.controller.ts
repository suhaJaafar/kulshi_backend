import {
  Body,
  Controller,
  Headers,
  HttpCode,
  HttpStatus,
  Post,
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
    @Headers('accept') accept: string,
  ) {
    const tokens = await this.googleAuthService.authenticate(tokenDto.token);
    const cookieOptions: CookieOptions = {
      httpOnly: true,
      signed: true,
      secure: true,
      sameSite: false,
    };

    if (accept === 'application/json') {
      return response.json(tokens).end();
    }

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
