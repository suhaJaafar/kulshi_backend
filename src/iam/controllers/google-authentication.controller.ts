import {
  Body,
  Controller,
  Headers,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  Res,
} from "@nestjs/common";
import { GoogleAuthenticationService } from "@app/services/google-authentication.service";
import { TokenDto } from "../dto/token.dto";
import {
  ApiBody,
  ApiForbiddenResponse,
  ApiHeader,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from "@nestjs/swagger";
import { Request, Response } from "express";
import { ConfigService } from "@nestjs/config";
import {
  ActiveUser,
  ApiBadRequestGenericResponse,
  ApiConflictGenericResponse,
  ApiInternalServerErrorGenericResponse,
  ApiUnauthorizedGenericResponse,
  Auth,
  Roles,
} from "@app/decorators";
import { AuthType, HeaderAcceptOptions, Tag, UserRole } from "@app/enums";
import {
  getRestrictedRoles,
  restrictUserAccessToRoles,
  returnTokensInPreferredFormat,
} from "@app/utils";
import { AuthTokensDto } from "@app/dto/auth-tokens.dto";
import { AuthenticationService } from "@app/services/authentication.service";

@Auth(AuthType.None)
@Controller("authentication/google")
@ApiTags(Tag.Authentication)
@ApiInternalServerErrorGenericResponse()
export class GoogleAuthenticationController {
  private readonly adminPanelURL: string;

  constructor(
    private readonly googleAuthService: GoogleAuthenticationService,
    private readonly configService: ConfigService,
    private readonly authService: AuthenticationService,
  ) {
    this.adminPanelURL = this.configService.getOrThrow("PLATFORM_ADMIN_PANEL");
  }

  @Post("signup")
  @ApiOperation({
    summary: "Signup with Google",
    operationId: "signupWithGoogle",
  })
  @ApiOkResponse({ type: AuthTokensDto })
  @ApiBadRequestGenericResponse()
  @ApiConflictGenericResponse()
  @ApiUnauthorizedGenericResponse()
  @ApiBody({ type: TokenDto })
  @ApiHeader({
    name: "accept",
    required: false,
    description: "Using `application/json` will return the tokens in the body",
  })
  async signupWithGoogle(
    @Body() tokenDto: TokenDto,
    @Headers("accept") accept: HeaderAcceptOptions,
    @Req() request: Request,
    @Res() response: Response,
  ): Promise<Response> {
    const adminPanelURL = this.adminPanelURL;
    // Create a new user with Google account
    const user = await this.googleAuthService.signUpWithGoogle(
      tokenDto.token,
      request.headers.origin,
    );

    // Restrict access to the admin panel
    const restrictedRoles = getRestrictedRoles(request, adminPanelURL);
    restrictUserAccessToRoles(user, restrictedRoles);

    // Generate tokens
    const tokens = await this.authService.generateTokens(user);

    // Return tokens in preferred format
    return returnTokensInPreferredFormat(accept, tokens, response);
  }

  @HttpCode(HttpStatus.OK)
  @Post("login")
  @ApiOperation({
    summary: "Login with Google",
    operationId: "loginWithGoogle",
  })
  @ApiOkResponse({ type: AuthTokensDto })
  @ApiBadRequestGenericResponse()
  @ApiConflictGenericResponse()
  @ApiUnauthorizedGenericResponse()
  @ApiBody({ type: TokenDto })
  @ApiHeader({
    name: "accept",
    required: false,
    description: "Using `application/json` will return the tokens in the body",
  })
  async loginWithGoogle(
    @Body() tokenDto: TokenDto,
    @Headers("accept") accept: HeaderAcceptOptions,
    @Req() request: Request,
    @Res() response: Response,
  ): Promise<Response> {
    const adminPanelURL = this.adminPanelURL;

    // Sign in and generate tokens
    const tokens = await this.googleAuthService.signInWithGoogle(
      tokenDto.token,
      request.headers.origin,
      getRestrictedRoles(request, adminPanelURL),
    );

    // Return tokens in preferred format
    return returnTokensInPreferredFormat(accept, tokens, response);
  }

  @Post("link")
  @Auth(AuthType.Bearer, AuthType.Cookie)
  @Roles(UserRole.USER)
  @ApiOperation({
    summary: "Link Google account",
    operationId: "linkGoogle",
  })
  @ApiOkResponse({ description: "Google account linked successfully" })
  @ApiBadRequestGenericResponse()
  @ApiConflictGenericResponse()
  @ApiInternalServerErrorGenericResponse()
  @ApiForbiddenResponse()
  async linkGoogle(
    @Body() tokenDto: TokenDto,
    @ActiveUser() activeUser: ActiveUserData,
    @Req() request: Request,
  ): Promise<void> {
    await this.googleAuthService.linkGoogleToUser(
      tokenDto.token,
      activeUser,
      request.headers.origin,
    );

    return;
  }

  @Post("unlink")
  @Auth(AuthType.Bearer, AuthType.Cookie)
  @Roles(UserRole.USER)
  @ApiOperation({
    summary: "Unlink Google account",
    operationId: "unlinkGoogle",
  })
  @ApiOkResponse({ description: "Google account unlinked successfully" })
  @ApiBadRequestGenericResponse()
  @ApiConflictGenericResponse()
  async unlinkGoogle(@ActiveUser() activeUser: ActiveUserData): Promise<void> {
    await this.googleAuthService.unlinkGoogleFromUser(activeUser);

    return;
  }
}
