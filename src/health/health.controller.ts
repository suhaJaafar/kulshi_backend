import { Controller, Get } from "@nestjs/common";
import { Auth } from "../iam/decorators/auth.decorator";
import { AuthType } from "../iam/enums";
import { ApiExcludeController } from "@nestjs/swagger";

@Auth(AuthType.None)
@Controller("health")
@ApiExcludeController()
export class HealthController {
  @Get()
  healthCheck() {
    return { message: "OK" };
  }
}
