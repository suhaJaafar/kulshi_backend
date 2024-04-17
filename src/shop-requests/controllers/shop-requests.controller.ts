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
  ApiBody,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from "@nestjs/swagger";
import {
  ActiveUser,
  ApiBadRequestGenericResponse,
  ApiInternalServerErrorGenericResponse,
  ApiNoContentGenericResponse,
  ApiNotFoundGenericResponse,
  ApiUnauthorizedGenericResponse,
  Auth,
  Roles,
} from "@app/decorators";
import { AuthType, Tag, UserRole } from "@app/enums";
import { ShopRequestsService } from "@app/services/shop-requests.service";
import { CreateShopRequestDto } from "@app/dto/create-shop-request.dto";
import { ShopRequest } from "@app/entities/shop-request.entity";
import { UpdateShopRequestDto } from "@app/dto/update-shop-request.dto";

@Controller("shop-requests")
@ApiTags(Tag.ShopRequests)
@Roles(UserRole.User)
@Auth(AuthType.Cookie, AuthType.Bearer)
@ApiUnauthorizedGenericResponse()
@ApiInternalServerErrorGenericResponse()
export class ShopRequestsController {
  constructor(private readonly requestShopService: ShopRequestsService) {}

  @Post()
  @ApiOperation({
    summary: "Create shop request",
    operationId: "createShopRequest",
  })
  @ApiBody({ type: CreateShopRequestDto })
  @ApiCreatedResponse({ type: ShopRequest })
  @ApiBadRequestGenericResponse()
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
  @ApiOkResponse({ type: ShopRequest })
  @ApiBadRequestGenericResponse()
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
  @ApiOkResponse({ type: ShopRequest })
  @ApiBadRequestGenericResponse()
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
  @ApiNoContentGenericResponse()
  @ApiNotFoundGenericResponse()
  async deleteOwnShopRequest(
    @ActiveUser() activeUser: ActiveUserData,
  ): Promise<void> {
    await this.requestShopService.deleteOwnShopRequest(activeUser);
    return;
  }
}
