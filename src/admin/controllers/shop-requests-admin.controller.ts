import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  NotFoundException,
  Param,
  ParseBoolPipe,
  Patch,
  Post,
  Query,
} from "@nestjs/common";
import { AuthType, Tag, UserRole } from "@app/enums";
import {
  ApiBody,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiTags,
} from "@nestjs/swagger";
import { ReviewShopRequestDto } from "@app/dto/review-shop-request.dto";
import { ShopRequest } from "@app/entities/shop-request.entity";
import { ShopRequestsService } from "@app/services/shop-requests.service";
import {
  FindManyShopRequestsDto,
  FindShopRequestsQueryDto,
} from "@app/dto/find-shop-requests-query.dto";
import { UpdateShopRequestDto } from "@app/dto/update-shop-request.dto";
import {
  ApiBadRequestGenericResponse,
  ApiInternalServerErrorGenericResponse,
  ApiNoContentGenericResponse,
  ApiUnauthorizedGenericResponse,
  Auth,
  Roles,
} from "@app/decorators";
import { ParseIntGenericPipe } from "@app/pipes";
import { ResendShopRequestNotificationDto } from "@app/dto/resend-shop-request-notification.dto";
import { ShopRequestDto } from "@app/dto/shop-request.dto";

@Controller("admin/shop-requests")
@Auth(AuthType.Cookie, AuthType.Bearer)
@Roles(UserRole.Admin)
@ApiTags(Tag.Admin)
@ApiUnauthorizedGenericResponse()
@ApiInternalServerErrorGenericResponse()
export class ShopRequestsAdminController {
  constructor(private readonly shopRequestsService: ShopRequestsService) {}

  @Post("review/:id")
  @Auth(AuthType.Cookie, AuthType.Bearer)
  @ApiOperation({
    summary: "Review shop request",
    operationId: "reviewShopRequest",
  })
  @ApiBody({ type: ReviewShopRequestDto })
  @ApiCreatedResponse({ type: ShopRequest })
  @ApiParam({ name: "id", type: "integer" })
  @ApiBadRequestGenericResponse()
  async reviewShopRequest(
    @Param("id", ParseIntGenericPipe) id: number,
    @Body() dto: ReviewShopRequestDto,
  ): Promise<void> {
    return this.shopRequestsService.reviewShopRequest(id, dto);
  }

  @Post("resend-notification")
  @Roles(UserRole.Admin)
  @ApiOperation({
    summary: "Resend shop request notification",
    operationId: "resendShopRequestNotification",
  })
  @ApiBody({ type: ResendShopRequestNotificationDto })
  @ApiBadRequestGenericResponse()
  async resendNotification(@Body() dto: ResendShopRequestNotificationDto) {
    return this.shopRequestsService.resendNotification(dto);
  }

  @Patch(":id")
  @ApiOperation({
    summary: "Update shop request as admin",
    operationId: "updateShopRequestAsAdmin",
  })
  @ApiOkResponse({ type: ShopRequestDto })
  @ApiParam({ name: "id", type: "integer" })
  @ApiBody({ type: UpdateShopRequestDto })
  async updateShopRequestAsAdmin(
    @Param("id", ParseIntGenericPipe) id: number,
    @Body() dto: UpdateShopRequestDto,
  ): Promise<ShopRequestDto> {
    return this.shopRequestsService.update(id, dto);
  }

  @Get()
  @ApiOperation({
    summary: "Get all shop requests",
    operationId: "getAllShopRequests",
  })
  @ApiOkResponse({ type: FindManyShopRequestsDto })
  async getAllShopRequests(
    @Query() params: FindShopRequestsQueryDto = {},
  ): Promise<FindManyShopRequestsDto> {
    return this.shopRequestsService.findAll(params);
  }

  @Get("by-id/:id")
  @ApiOperation({
    summary: "Get shop request by ID",
    operationId: "getShopRequestById",
  })
  @ApiOkResponse({ type: ShopRequestDto })
  @ApiParam({ name: "id", type: "integer" })
  @ApiQuery({ name: "includeResolved", type: Boolean, required: false })
  @ApiBadRequestGenericResponse()
  async getShopRequestById(
    @Param("id", ParseIntGenericPipe) id: number,
    @Query("includeResolved", new ParseBoolPipe({ optional: true }))
    includeResolved?: boolean,
  ): Promise<ShopRequestDto> {
    const shopRequest = await this.shopRequestsService.findOneById(id, {
      withDeleted: includeResolved,
    });
    if (!shopRequest) throw new NotFoundException();
    return shopRequest;
  }

  @Delete(":id")
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: "Delete shop request by ID",
    operationId: "deleteShopRequestById",
  })
  @ApiNoContentGenericResponse()
  @ApiParam({ name: "id", type: "integer" })
  @ApiBadRequestGenericResponse()
  async deleteShopRequestById(
    @Param("id", ParseIntGenericPipe) id: number,
  ): Promise<void> {
    await this.shopRequestsService.delete(id);
    return;
  }
}
