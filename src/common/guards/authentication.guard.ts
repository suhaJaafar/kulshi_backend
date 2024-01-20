import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { AuthType } from "@app/enums";
import { AccessTokenGuard } from "@app/guards";
import { AUTH_TYPE_KEY } from "@app/decorators";
import { CookieAuthGuard } from "./cookie-auth.guard";

@Injectable()
export class AuthenticationGuard implements CanActivate {
  private static readonly defaultAuthType = AuthType.Bearer;
  private readonly authTypeGuardMap: Record<
    AuthType,
    CanActivate | CanActivate[]
  > = {
    [AuthType.Cookie]: this.cookieAuthGuard,
    [AuthType.Bearer]: this.accessTokenGuard,
    [AuthType.None]: { canActivate: () => true },
  };

  constructor(
    private readonly reflector: Reflector,
    private readonly accessTokenGuard: AccessTokenGuard,
    private readonly cookieAuthGuard: CookieAuthGuard,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const authTypes = this.reflector.getAllAndOverride<AuthType[]>(
      AUTH_TYPE_KEY,
      [context.getHandler(), context.getClass()],
    ) ?? [AuthenticationGuard.defaultAuthType];
    const allGuards = Object.entries(this.authTypeGuardMap);
    let error = new UnauthorizedException();

    const canActivate: Record<AuthType, boolean> = {
      [AuthType.Cookie]: false,
      [AuthType.Bearer]: false,
      [AuthType.None]: false,
    };
    for (const [authType, guard] of allGuards) {
      await Promise.resolve((guard as CanActivate).canActivate(context))
        .then(() => {
          canActivate[authType as any as AuthType] = true;
        })
        .catch((err) => {
          canActivate[authType as any as AuthType] = false;
          error = err;
        });
    }
    // The only type is NONE
    if (authTypes.length === 1 && authTypes[0] === AuthType.None) return true;
    else {
      const result = authTypes
        .filter((t) => t !== AuthType.None)
        .some((t) => canActivate[t]);
      if (!result) throw error;
    }
    return true;
  }
}
