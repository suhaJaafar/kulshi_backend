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
  ApiAcceptedResponse,
  ApiBadRequestResponse,
  ApiBody,
  ApiConflictResponse,
  ApiHeader,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from "@nestjs/swagger";
import { Request, Response } from "express";
import { ConfigService } from "@nestjs/config";
import { ActiveUser, Auth, Roles } from "@app/decorators";
import { AuthType, HeaderAcceptOptions, UserRole } from "@app/enums";
import {
  getRestrictedRoles,
  restrictUserAccessToRoles,
  returnTokensInPreferredFormat,
} from "@app/utils";
import { AuthTokensDto } from "@app/dto/auth-tokens.dto";
import { AuthenticationService } from "@app/services/authentication.service";

@Auth(AuthType.None)
@Controller("authentication/google")
@ApiTags("Authentication")
export class GoogleAuthenticationController {
  private readonly adminPanelURL: string;
  private readonly backendURL: string;

  constructor(
    private readonly googleAuthService: GoogleAuthenticationService,
    private readonly configService: ConfigService,
    private readonly authService: AuthenticationService,
  ) {
    this.adminPanelURL = this.configService.getOrThrow("PLATFORM_ADMIN_PANEL");
    this.backendURL = this.configService.getOrThrow("PLATFORM_BACKEND");
  }

  @Post("signup")
  @ApiOperation({
    summary: "Signup with Google",
    operationId: "signupWithGoogle",
  })
  @ApiOkResponse({ type: AuthTokensDto })
  @ApiBadRequestResponse()
  @ApiConflictResponse()
  @ApiUnauthorizedResponse()
  @ApiBody({ type: TokenDto })
  @ApiHeader({
    name: "accept",
    enum: HeaderAcceptOptions,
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
    const user = await this.googleAuthService.signUpWithGoogle(tokenDto.token);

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
  @ApiBadRequestResponse()
  @ApiConflictResponse()
  @ApiUnauthorizedResponse()
  @ApiBody({ type: TokenDto })
  @ApiHeader({
    name: "accept",
    enum: HeaderAcceptOptions,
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
      getRestrictedRoles(request, adminPanelURL),
    );

    // Return tokens in preferred format
    return returnTokensInPreferredFormat(accept, tokens, response);
  }

  @HttpCode(HttpStatus.ACCEPTED)
  @Post("link")
  @Auth(AuthType.Bearer, AuthType.Cookie)
  @Roles(UserRole.USER)
  @ApiOperation({
    summary: "Link Google account",
    operationId: "linkGoogle",
  })
  @ApiAcceptedResponse()
  @ApiBadRequestResponse()
  @ApiConflictResponse()
  async linkGoogle(
    @Body() tokenDto: TokenDto,
    @ActiveUser() activeUser: ActiveUserData,
  ): Promise<void> {
    await this.googleAuthService.linkGoogleToUser(tokenDto.token, activeUser);

    return;
  }

  @HttpCode(HttpStatus.ACCEPTED)
  @Post("unlink")
  @Auth(AuthType.Bearer, AuthType.Cookie)
  @Roles(UserRole.USER)
  @ApiOperation({
    summary: "Unlink Google account",
    operationId: "unlinkGoogle",
  })
  @ApiAcceptedResponse()
  @ApiBadRequestResponse()
  @ApiConflictResponse()
  async unlinkGoogle(@ActiveUser() activeUser: ActiveUserData): Promise<void> {
    await this.googleAuthService.unlinkGoogleFromUser(activeUser);

    return;
  }
}
