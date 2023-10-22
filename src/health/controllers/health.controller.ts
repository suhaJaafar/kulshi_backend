import { Controller, Get } from "@nestjs/common";
import { ApiExcludeController } from "@nestjs/swagger";
import { Auth } from "@app/decorators";
import { AuthType } from "@app/enums";

@Auth(AuthType.None)
@Controller("health")
@ApiExcludeController()
export class HealthController {
  @Get()
  healthCheck() {
    return { message: "OK" };
  }
}
