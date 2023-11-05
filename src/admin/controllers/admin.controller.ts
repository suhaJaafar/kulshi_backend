import { Controller, Get } from "@nestjs/common";
import { ApiOkResponse, ApiOperation, ApiTags } from "@nestjs/swagger";
import {
  ApiInternalServerErrorGenericResponse,
  ApiUnauthorizedGenericResponse,
  Auth,
  Roles,
} from "@app/decorators";
import { AuthType, Tag, UserRole } from "@app/enums";
import { FacetsDto } from "@app/dto/facets.dto";
import { DbTransactionService } from "@app/services/db-transaction.service";

@Controller("admin")
@ApiTags(Tag.Admin)
@Auth(AuthType.Cookie, AuthType.Bearer)
@Roles(UserRole.ADMIN)
@ApiUnauthorizedGenericResponse()
@ApiInternalServerErrorGenericResponse()
export class AdminController {
  constructor(private readonly dbTransactionService: DbTransactionService) {}

  @Get("facets")
  @ApiOperation({
    summary: "Get facets",
    operationId: "facets",
  })
  @ApiOkResponse({
    description: "Facets representing statistics of the system",
    type: FacetsDto,
  })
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
