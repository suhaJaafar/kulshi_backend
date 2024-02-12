import {
  CanActivate,
  ExecutionContext,
  Inject,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { ConfigType } from "@nestjs/config";
import { jwtConfig } from "@app/configs";
import { REQUEST_USER_KEY } from "@app/constants";
import { extractTokenFromCookie } from "@app/utils";

@Injectable()
export class CookieAuthGuard implements CanActivate {
  constructor(
    private readonly jwtService: JwtService,
    @Inject(jwtConfig.KEY)
    private readonly jwtConfiguration: ConfigType<typeof jwtConfig>,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const accessToken = extractTokenFromCookie(request);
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
}
