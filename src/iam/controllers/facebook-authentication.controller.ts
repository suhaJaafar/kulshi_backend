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
  ApiBody,
  ApiHeader,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from "@nestjs/swagger";
import { Request, Response } from "express";
import { ConfigService } from "@nestjs/config";
import { FacebookAuthenticationService } from "@app/services/facebook-authentication.service";
import { TokenDto } from "@app/dto/token.dto";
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
@Controller("authentication/facebook")
@ApiTags(Tag.Authentication)
@ApiInternalServerErrorGenericResponse()
export class FacebookAuthenticationController {
  private readonly adminPanelURL: string;

  constructor(
    private readonly facebookAuthService: FacebookAuthenticationService,
    private readonly configService: ConfigService,
    private readonly authService: AuthenticationService,
  ) {
    this.adminPanelURL = this.configService.getOrThrow("PLATFORM_ADMIN_PANEL");
  }

  @Post("signup")
  @ApiOperation({
    summary: "Signup with Facebook",
    operationId: "signupWithFacebook",
  })
  @ApiBody({ type: TokenDto })
  @ApiHeader({
    name: "accept",
    enum: HeaderAcceptOptions,
    required: false,
    description: "Using `application/json` will return the tokens in the body",
  })
  @ApiOkResponse({ type: AuthTokensDto })
  @ApiBadRequestGenericResponse()
  @ApiConflictGenericResponse()
  @ApiUnauthorizedGenericResponse()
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
  @ApiBody({ type: TokenDto })
  @ApiHeader({
    name: "accept",
    enum: HeaderAcceptOptions,
    required: false,
    description: "Using `application/json` will return the tokens in the body",
  })
  @ApiOkResponse({ type: AuthTokensDto })
  @ApiBadRequestGenericResponse()
  @ApiConflictGenericResponse()
  @ApiUnauthorizedGenericResponse()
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

  @HttpCode(HttpStatus.OK)
  @Post("link")
  @Auth(AuthType.Bearer, AuthType.Cookie)
  @Roles(UserRole.USER)
  @ApiOperation({
    summary: "Link Facebook account",
    operationId: "linkFacebook",
  })
  @ApiOkResponse()
  @ApiBadRequestGenericResponse()
  @ApiConflictGenericResponse()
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

  @HttpCode(HttpStatus.OK)
  @Post("unlink")
  @Auth(AuthType.Bearer, AuthType.Cookie)
  @Roles(UserRole.USER)
  @ApiOperation({
    summary: "Unlink Facebook account",
    operationId: "unlinkFacebook",
  })
  @ApiOkResponse()
  @ApiBadRequestGenericResponse()
  @ApiConflictGenericResponse()
  async unlinkFacebook(
    @ActiveUser() activeUser: ActiveUserData,
  ): Promise<void> {
    await this.facebookAuthService.unlinkFacebookFromUser(activeUser);

    return;
  }
}
