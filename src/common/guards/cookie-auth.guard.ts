import {
  CanActivate,
  ExecutionContext,
  Inject,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { ConfigType } from "@nestjs/config";
import { Request } from "express";
import { jwtConfig } from "@app/configs";
import { ACCESS_TOKEN_COOKIE_NAME, REQUEST_USER_KEY } from "@app/constants";

@Injectable()
export class CookieAuthGuard implements CanActivate {
  constructor(
    private readonly jwtService: JwtService,
    @Inject(jwtConfig.KEY)
    private readonly jwtConfiguration: ConfigType<typeof jwtConfig>,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    console.log("CookieAuthGuard Called");
    const request = context.switchToHttp().getRequest();
    const accessToken = this.extractTokenFromCookie(request);
    if (!accessToken) throw new UnauthorizedException();
    try {
      request[REQUEST_USER_KEY] = await this.jwtService.verify(
        accessToken,
        this.jwtConfiguration,
      );
    } catch (err) {
      throw new UnauthorizedException();
    }
    return true;
  }

  private extractTokenFromCookie(request: Request): string | undefined {
    if (!request.signedCookies) return undefined;
    const accessToken = request.signedCookies[ACCESS_TOKEN_COOKIE_NAME];
    try {
      return accessToken;
    } catch (e) {}
    return undefined;
  }
}
