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
import { REQUEST_USER_KEY, WS_REQUEST_USER_KEY } from "@app/constants";
import { extractTokenFromHeader } from "@app/utils";

@Injectable()
export class AccessTokenGuard implements CanActivate {
  constructor(
    private readonly jwtService: JwtService,
    @Inject(jwtConfig.KEY)
    private readonly jwtConfiguration: ConfigType<typeof jwtConfig>,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isHttp = context.getType() === "http";
    const isWs = context.getType() === "ws";

    if (isHttp) {
      return this.handleHttp(context);
    } else if (isWs) {
      return this.handleWs(context);
    }

    // If the context type is neither HTTP nor WebSocket, deny access
    throw new UnauthorizedException();
  }

  private async handleHttp(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const accessToken = extractTokenFromHeader(request);

    if (!accessToken) {
      throw new UnauthorizedException();
    }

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

  private async handleWs(context: ExecutionContext): Promise<boolean> {
    const client = context.switchToWs().getClient();
    const accessToken = extractTokenFromHeader(client.handshake.headers);

    if (!accessToken) {
      throw new UnauthorizedException();
    }

    try {
      client.getData()[WS_REQUEST_USER_KEY] =
        await this.jwtService.verifyAsync(accessToken);
    } catch {
      throw new UnauthorizedException();
    }

    return true;
  }
}
