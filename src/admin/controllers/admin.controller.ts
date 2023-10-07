import { Controller, Get } from '@nestjs/common';
import {
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { Auth } from '../../iam/decorators/auth.decorator';
import { AuthType } from '../../iam/enums';
import { Roles } from '../../iam/authorization/decorators/roles/roles.decorator';
import { UserRole } from '../../users/enums';
import { DbTransactionService } from '../../common/services/db-transaction';
import { FacetsDto } from '../dto/facets.dto';

@Controller('admin')
@ApiTags('Admin')
@Auth(AuthType.Cookie, AuthType.Bearer)
@Roles(UserRole.ADMIN)
@ApiUnauthorizedResponse()
export class AdminController {
  constructor(private readonly dbTransactionService: DbTransactionService) {}

  @Get('facets')
  @ApiOperation({
    summary: 'Get facets',
    operationId: 'facets',
  })
  @ApiOkResponse({ type: FacetsDto })
  async facets() {
    return this.dbTransactionService.runInTransaction(async (runner) => {
      return runner.manager
        .query(
          `
        SELECT 
          (SELECT COUNT(*)::int FROM "user") AS users,
          (SELECT COUNT(*)::int FROM "shop") AS shops,
          (SELECT COUNT(*)::int FROM "shop_request" WHERE deleted_at IS NULL) AS shop_requests
      `,
        )
        .then((res): FacetsDto => {
          const result: {
            users: number;
            shops: number;
            shop_requests: number;
          } = res[0];
          return {
            users: result.users,
            shops: result.shops,
            shopRequests: result.shop_requests,
          };
        });
    });
  }
}
