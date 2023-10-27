import {
  Body,
  Controller,
  Delete,
  Get,
  NotFoundException,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
} from "@nestjs/common";
import { AuthType, UserRole } from "@app/enums";
import {
  ApiBadRequestResponse,
  ApiBody,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
  ApiUnauthorizedResponse,
} from "@nestjs/swagger";
import { ReviewShopRequestDto } from "@app/dto/review-shop-request.dto";
import { ShopRequest } from "@app/entities/shop-request.entity";
import { ShopRequestsService } from "@app/services/shop-requests.service";
import {
  FindManyShopRequestsDto,
  FindShopRequestsQueryDto,
} from "@app/dto/find-shop-requests-query.dto";
import { UpdateShopRequestDto } from "@app/dto/update-shop-request.dto";
import { Auth, Roles } from "@app/decorators";

@Controller("admin/shop-requests")
@Auth(AuthType.Cookie, AuthType.Bearer)
@Roles(UserRole.ADMIN)
@ApiTags("Shop Requests")
@ApiUnauthorizedResponse()
export class ShopRequestsAdminController {
  constructor(private readonly shopRequestsService: ShopRequestsService) {}

  @Post("review/:id")
  @Auth(AuthType.Cookie, AuthType.Bearer)
  @ApiOperation({
    summary: "Review shop request",
    operationId: "reviewShopRequest",
  })
  @ApiBody({ type: ReviewShopRequestDto })
  @ApiResponse({ type: ShopRequest })
  @ApiParam({ name: "id", type: Number })
  @ApiBadRequestResponse()
  async reviewShopRequest(
    @Param("id", ParseIntPipe) id: number,
    @Body() dto: ReviewShopRequestDto,
  ): Promise<void> {
    return this.shopRequestsService.reviewShopRequest(id, dto);
  }

  @Patch(":id")
  @ApiOperation({
    summary: "Update shop request as admin",
    operationId: "updateShopRequestAsAdmin",
  })
  @ApiResponse({ type: ShopRequest })
  @ApiParam({ name: "id", type: Number })
  @ApiBody({ type: UpdateShopRequestDto })
  async updateShopRequestAsAdmin(
    @Param("id", ParseIntPipe) id: number,
    @Body() dto: UpdateShopRequestDto,
  ): Promise<ShopRequest> {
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
  @ApiResponse({ type: ShopRequest })
  @ApiParam({ name: "id", type: Number })
  @ApiBadRequestResponse()
  async getShopRequestById(
    @Param("id", ParseIntPipe) id: number,
  ): Promise<ShopRequest> {
    const shopRequest = await this.shopRequestsService.findOneById(id);
    if (!shopRequest) throw new NotFoundException();
    return shopRequest;
  }

  @Delete(":id")
  @ApiOperation({
    summary: "Delete shop request by ID",
    operationId: "deleteShopRequestById",
  })
  @ApiResponse({ type: ShopRequest })
  @ApiParam({ name: "id", type: Number })
  @ApiBadRequestResponse()
  async deleteShopRequestById(
    @Param("id", ParseIntPipe) id: number,
  ): Promise<void> {
    return this.shopRequestsService.delete(id);
  }
}
