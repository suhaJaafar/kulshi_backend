import { AuthenticationGuard } from "./authentication.guard";
import { Reflector } from "@nestjs/core";
import { AccessTokenGuard } from "./access-token.guard";
import { CookieAuthGuard } from "./cookie-auth.guard";
import { JwtService } from "@nestjs/jwt";
import { jwtConfig } from "@app/configs";
import { ConfigType } from "@nestjs/config";

const jwtService = new JwtService();
const config: ConfigType<typeof jwtConfig> = {} as any;

describe("AuthenticationGuard", () => {
  it("should be defined", () => {
    expect(
      new AuthenticationGuard(
        new Reflector(),
        new AccessTokenGuard(jwtService, config),
        new CookieAuthGuard(jwtService, config),
      ),
    ).toBeDefined();
  });
});
