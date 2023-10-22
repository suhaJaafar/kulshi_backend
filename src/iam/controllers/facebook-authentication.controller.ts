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
import { FacebookAuthenticationService } from "@app/services/facebook-authentication.service";
import { TokenDto } from "@app/dto/token.dto";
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
@Controller("authentication/facebook")
@ApiTags("Authentication")
export class FacebookAuthenticationController {
  private readonly adminPanelURL: string;
  private readonly backendURL: string;

  constructor(
    private readonly facebookAuthService: FacebookAuthenticationService,
    private readonly configService: ConfigService,
    private readonly authService: AuthenticationService,
  ) {
    this.adminPanelURL = this.configService.getOrThrow("PLATFORM_ADMIN_PANEL");
    this.backendURL = this.configService.getOrThrow("PLATFORM_BACKEND");
  }

  @Post("signup")
  @ApiOperation({
    summary: "Signup with Facebook",
    operationId: "signupWithFacebook",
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
  async signupWithFacebook(
    @Body() tokenDto: TokenDto,
    @Headers("accept") accept: HeaderAcceptOptions,
    @Req() request: Request,
    @Res() response: Response,
  ): Promise<Response> {
    const adminPanelURL = this.adminPanelURL;

    // Create a new user with Facebook account
    const user = await this.facebookAuthService.signUpWithFacebook(
      tokenDto.token,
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
    summary: "Login with Facebook",
    operationId: "loginWithFacebook",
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
  async loginWithFacebook(
    @Body() tokenDto: TokenDto,
    @Headers("accept") accept: HeaderAcceptOptions,
    @Req() request: Request,
    @Res() response: Response,
  ): Promise<Response> {
    const adminPanelURL = this.adminPanelURL;

    // Sign in and generate tokens
    const tokens = await this.facebookAuthService.signInWithFacebook(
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
    summary: "Link Facebook account",
    operationId: "linkFacebook",
  })
  @ApiAcceptedResponse()
  @ApiBadRequestResponse()
  @ApiConflictResponse()
  async linkFacebook(
    @Body() tokenDto: TokenDto,
    @ActiveUser() activeUser: ActiveUserData,
  ): Promise<void> {
    await this.facebookAuthService.linkFacebookToUser(
      tokenDto.token,
      activeUser,
    );

    return;
  }

  @HttpCode(HttpStatus.ACCEPTED)
  @Post("unlink")
  @Auth(AuthType.Bearer, AuthType.Cookie)
  @Roles(UserRole.USER)
  @ApiOperation({
    summary: "Unlink Facebook account",
    operationId: "unlinkFacebook",
  })
  @ApiAcceptedResponse()
  @ApiBadRequestResponse()
  @ApiConflictResponse()
  async unlinkFacebook(
    @ActiveUser() activeUser: ActiveUserData,
  ): Promise<void> {
    await this.facebookAuthService.unlinkFacebookFromUser(activeUser);

    return;
  }
}
