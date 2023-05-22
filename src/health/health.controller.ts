import { Controller, Get } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Auth } from '../iam/decorators/auth.decorator';
import { AuthType } from '../iam/enums';

@Auth(AuthType.None)
@Controller('health')
@ApiTags('Health')
export class HealthController {
  @Get()
  check() {
    return { message: 'OK' };
  }
}
