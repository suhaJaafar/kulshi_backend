import {
  Controller,
  Get,
  Param,
  ParseIntPipe,
  ParseUUIDPipe,
  Query,
} from "@nestjs/common";
import {
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiTags,
} from "@nestjs/swagger";
import {
  ApiBadRequestGenericResponse,
  ApiInternalServerErrorGenericResponse,
  ApiUnauthorizedGenericResponse,
  Auth,
  Roles,
} from "@app/decorators";
import { AuthType, Tag, UserRole } from "@app/enums";
import { ViewsService } from "@app/services/views.service";
import { GetTotalViewsDto } from "@app/dto/get-total-views.dto";
import { ParseDateGenericPipe } from "@app/pipes";

@Controller("view")
@ApiTags(Tag.PlatformViews)
@Auth(AuthType.Cookie, AuthType.Bearer)
@Roles(UserRole.Admin)
@ApiInternalServerErrorGenericResponse()
@ApiUnauthorizedGenericResponse()
@ApiBadRequestGenericResponse()
export class PlatformViewsController {
  constructor(private readonly viewService: ViewsService) {}

  @Get("shop/:id")
  @ApiOperation({
    summary: "Get a shop's total views",
    operationId: "getShopViews",
  })
  @ApiParam({ name: "id", type: String, format: "uuid" })
  @ApiQuery({ name: "since", type: Date })
  @ApiOkResponse({ type: GetTotalViewsDto })
  getShopViews(
    @Param("id", ParseUUIDPipe) id: string,
    @Query("since", ParseDateGenericPipe) since: Date,
  ): Promise<GetTotalViewsDto> {
    return this.viewService.getShopViews(id, since);
  }

  @Get("service/:id")
  @ApiOperation({
    summary: "Get a service's total views",
    operationId: "getServiceViews",
  })
  @ApiParam({ name: "id", type: "integer" })
  @ApiQuery({ name: "since", type: Date })
  @ApiOkResponse({ type: GetTotalViewsDto })
  getServiceViews(
    @Param("id", ParseIntPipe) id: number,
    @Query("since", ParseDateGenericPipe) since: Date,
  ): Promise<GetTotalViewsDto> {
    return this.viewService.getServiceViews(id, since);
  }

  @Get("bundle/:id")
  @ApiOperation({
    summary: "Get a bundle's total views",
    operationId: "getBundleViews",
  })
  @ApiParam({ name: "id", type: "integer" })
  @ApiQuery({ name: "since", type: Date })
  @ApiOkResponse({ type: GetTotalViewsDto })
  getBundleViews(
    @Param("id", ParseIntPipe) id: number,
    @Query("since", ParseDateGenericPipe) since: Date,
  ): Promise<GetTotalViewsDto> {
    return this.viewService.getBundleViews(id, since);
  }

  @Get("category/:id")
  @ApiOperation({
    summary: "Get a category's total views",
    operationId: "getCategoryViews",
  })
  @ApiParam({ name: "id", type: "integer" })
  @ApiQuery({ name: "since", type: Date })
  @ApiOkResponse({ type: GetTotalViewsDto })
  getCategoryViews(
    @Param("id", ParseIntPipe) id: number,
    @Query("since", ParseDateGenericPipe) since: Date,
  ): Promise<GetTotalViewsDto> {
    return this.viewService.getCategoryViews(id, since);
  }
}
