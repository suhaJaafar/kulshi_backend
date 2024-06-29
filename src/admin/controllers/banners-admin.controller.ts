import {
  ApiInternalServerErrorGenericResponse,
  Auth,
  Roles,
} from "@app/decorators";
import {
  FindBannersQueryForAdminDto,
  FindManyBannersDto,
} from "@app/dto/find-banners-query-for-admin.dto";
import { AuthType, Tag, UserRole } from "@app/enums";
import { BannersService } from "@app/services/banners.service";
import { Controller, Get, Query } from "@nestjs/common";
import { ApiOkResponse, ApiOperation, ApiTags } from "@nestjs/swagger";

@Controller("admin/banners")
@Auth(AuthType.Cookie, AuthType.Bearer)
@Roles(UserRole.Admin)
@ApiTags(Tag.Admin)
@ApiInternalServerErrorGenericResponse()
export class BannersAdminController {
  constructor(private readonly bannersService: BannersService) {}

  @Get()
  @ApiOperation({
    summary: "Get banners for admin",
    operationId: "getBannersForAdmin",
  })
  @ApiOkResponse({ type: FindManyBannersDto })
  async getBannersAdmin(
    @Query() params: FindBannersQueryForAdminDto,
  ): Promise<FindManyBannersDto> {
    return await this.bannersService.findAll(params);
  }
}
