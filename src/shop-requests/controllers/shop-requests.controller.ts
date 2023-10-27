import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  NotFoundException,
  Patch,
  Post,
} from "@nestjs/common";
import {
  ApiAcceptedResponse,
  ApiBadRequestResponse,
  ApiBody,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from "@nestjs/swagger";
import { ActiveUser, Auth, Roles } from "@app/decorators";
import { AuthType, UserRole } from "@app/enums";
import { ShopRequestsService } from "@app/services/shop-requests.service";
import { CreateShopRequestDto } from "@app/dto/create-shop-request.dto";
import { ShopRequest } from "@app/entities/shop-request.entity";
import { UpdateShopRequestDto } from "@app/dto/update-shop-request.dto";

@Controller("shop-requests")
@ApiTags("Shop Requests")
@Roles(UserRole.USER)
@Auth(AuthType.Cookie, AuthType.Bearer)
@ApiUnauthorizedResponse()
export class ShopRequestsController {
  constructor(private readonly requestShopService: ShopRequestsService) {}
  @Post()
  @ApiOperation({
    summary: "Create shop request",
    operationId: "createShopRequest",
  })
  @ApiBody({ type: CreateShopRequestDto })
  @ApiCreatedResponse({ type: ShopRequest })
  @ApiBadRequestResponse()
  async create(
    @Body() createShopRequestDto: CreateShopRequestDto,
    @ActiveUser() activeUser: ActiveUserData,
  ): Promise<ShopRequest> {
    return this.requestShopService.create(createShopRequestDto, activeUser);
  }

  @Patch()
  @ApiOperation({
    summary: "Update shop request",
    operationId: "updateShopRequest",
  })
  @ApiBody({ type: UpdateShopRequestDto })
  @ApiAcceptedResponse({ type: ShopRequest })
  @ApiBadRequestResponse()
  async update(
    @Body() updateShopRequestDto: UpdateShopRequestDto,
    @ActiveUser() activeUser: ActiveUserData,
  ): Promise<ShopRequest> {
    return this.requestShopService.updateOwnShopRequest(
      activeUser,
      updateShopRequestDto,
    );
  }

  @Get()
  @ApiOperation({
    summary: "Get own shop request",
    operationId: "getOwnShopRequest",
  })
  @ApiAcceptedResponse({ type: ShopRequest })
  @ApiBadRequestResponse()
  async getOwnShopRequest(
    @ActiveUser() activeUser: ActiveUserData,
  ): Promise<ShopRequest> {
    const shopRequest = await this.requestShopService.findSelf(activeUser);
    if (!shopRequest) throw new NotFoundException();
    return shopRequest;
  }

  @Delete()
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: "Delete own shop request",
    operationId: "deleteOwnShopRequest",
  })
  @ApiNoContentResponse()
  @ApiNotFoundResponse()
  async deleteOwnShopRequest(
    @ActiveUser() activeUser: ActiveUserData,
  ): Promise<void> {
    return this.requestShopService.deleteOwnShopRequest(activeUser);
  }
}
