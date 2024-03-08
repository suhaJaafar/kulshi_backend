import {
  CanActivate,
  ExecutionContext,
  Inject,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import { ConfigType } from "@nestjs/config";
import { JwtService } from "@nestjs/jwt";
import { jwtConfig } from "@app/configs";
import { REQUEST_USER_KEY } from "@app/constants";
import { extractTokenFromHeader } from "@app/utils";

@Injectable()
export class AccessTokenGuard implements CanActivate {
  constructor(
    private readonly jwtService: JwtService,
    @Inject(jwtConfig.KEY)
    private readonly jwtConfiguration: ConfigType<typeof jwtConfig>,
  ) {}

  static async validateAccessToken(
    jwtService: JwtService,
    accessToken: string,
    jwtConfiguration: ConfigType<typeof jwtConfig>,
  ): Promise<boolean> {
    try {
      await jwtService.verifyAsync(accessToken, jwtConfiguration);
      return true;
    } catch {
      return false;
    }
  }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const accessToken = extractTokenFromHeader(request);
    if (!accessToken) throw new UnauthorizedException();
    try {
      request[REQUEST_USER_KEY] = await this.jwtService.verifyAsync(
        accessToken,
        this.jwtConfiguration,
      );
    } catch {
      throw new UnauthorizedException();
    }
    return true;
  }
}
