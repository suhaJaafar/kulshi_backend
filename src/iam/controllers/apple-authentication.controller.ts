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
import { AppleAuthenticationService } from "@app/services/apple-authentication.service";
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
@Controller("authentication/apple")
@ApiTags(Tag.Authentication)
@ApiInternalServerErrorGenericResponse()
export class AppleAuthenticationController {
  private readonly adminPanelURL: string;

  constructor(
    private readonly appleAuthService: AppleAuthenticationService,
    private readonly configService: ConfigService,
    private readonly authService: AuthenticationService,
  ) {
    this.adminPanelURL = this.configService.getOrThrow("PLATFORM_ADMIN_PANEL");
  }

  @Post("signup")
  @ApiOperation({
    summary: "Signup with Apple",
    operationId: "signupWithApple",
  })
  @ApiBody({ type: TokenDto })
  @ApiHeader({
    name: "accept",
    required: false,
    description: "Using `application/json` will return the tokens in the body",
  })
  @ApiOkResponse({ type: AuthTokensDto })
  @ApiBadRequestGenericResponse()
  @ApiConflictGenericResponse()
  @ApiUnauthorizedGenericResponse()
  async signupWithApple(
    @Body() tokenDto: TokenDto,
    @Headers("accept") accept: HeaderAcceptOptions,
    @Req() request: Request,
    @Res() response: Response,
  ): Promise<Response> {
    const adminPanelURL = this.adminPanelURL;

    // Create a new user with Apple account
    const user = await this.appleAuthService.signUpWithApple(tokenDto.token);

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
    summary: "Login with Apple",
    operationId: "loginWithApple",
  })
  @ApiBody({ type: TokenDto })
  @ApiHeader({
    name: "accept",
    required: false,
    description: "Using `application/json` will return the tokens in the body",
  })
  @ApiOkResponse({ type: AuthTokensDto })
  @ApiBadRequestGenericResponse()
  @ApiConflictGenericResponse()
  @ApiUnauthorizedGenericResponse()
  async loginWithApple(
    @Body() tokenDto: TokenDto,
    @Headers("accept") accept: HeaderAcceptOptions,
    @Req() request: Request,
    @Res() response: Response,
  ): Promise<Response> {
    const adminPanelURL = this.adminPanelURL;

    // Sign in and generate tokens
    const tokens = await this.appleAuthService.signInWithApple(
      tokenDto.token,
      getRestrictedRoles(request, adminPanelURL),
    );

    // Return tokens in preferred format
    return returnTokensInPreferredFormat(accept, tokens, response);
  }

  @HttpCode(HttpStatus.OK)
  @Post("link")
  @Auth(AuthType.Bearer, AuthType.Cookie)
  @Roles(UserRole.User)
  @ApiOperation({
    summary: "Link Apple account",
    operationId: "linkApple",
  })
  @ApiOkResponse()
  @ApiBadRequestGenericResponse()
  @ApiConflictGenericResponse()
  async linkApple(
    @Body() tokenDto: TokenDto,
    @ActiveUser() activeUser: ActiveUserData,
  ): Promise<void> {
    await this.appleAuthService.linkAppleToUser(tokenDto.token, activeUser);

    return;
  }

  @HttpCode(HttpStatus.OK)
  @Post("unlink")
  @Auth(AuthType.Bearer, AuthType.Cookie)
  @Roles(UserRole.User)
  @ApiOperation({
    summary: "Unlink Apple account",
    operationId: "unlinkApple",
  })
  @ApiOkResponse()
  @ApiBadRequestGenericResponse()
  @ApiConflictGenericResponse()
  async unlinkApple(@ActiveUser() activeUser: ActiveUserData): Promise<void> {
    await this.appleAuthService.unlinkAppleFromUser(activeUser);

    return;
  }
}
