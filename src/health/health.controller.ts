import { Controller, Get } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Auth } from '../iam/decorators/auth.decorator';
import { AuthType } from '../iam/enums';
import { Roles } from '../iam/authorization/decorators/roles/roles.decorator';
import { UserRole } from '../users/enums';

@Auth(AuthType.None)
@Controller('health')
@Roles(UserRole.ADMIN)
@ApiTags('Health')
export class HealthController {
  @Get()
  @ApiOkResponse({ description: 'OK' })
  @ApiOperation({ summary: 'Health check', operationId: 'healthCheck' })
  healthCheck() {
    return { message: 'OK' };
  }
}
