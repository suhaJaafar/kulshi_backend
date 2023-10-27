import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  NotFoundException,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  UploadedFiles,
  UseInterceptors,
} from "@nestjs/common";
import {
  ApiBadRequestResponse,
  ApiBody,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
  ApiUnauthorizedResponse,
} from "@nestjs/swagger";
import { FilesInterceptor } from "@nestjs/platform-express";
import { ShopsService } from "@app/services/shops.service";
import { AuthType, UserRole } from "@app/enums";
import { Shop } from "@app/entities/shop.entity";
import { UpdateShopDto } from "@app/dto/update-shop.dto";
import { ActiveUser, ApiFiles, Auth, Roles } from "@app/decorators";
import { AddShopImagesDto } from "@app/dto/add-shop-images.dto";
import {
  FindManyShopsDto,
  FindNearShopsQueryDto,
  FindShopsQueryDto,
} from "@app/dto/find-shops-query.dto";

@Controller("shops")
@ApiTags("Shops")
export class ShopsController {
  constructor(private readonly shopsService: ShopsService) {}

  @Post("images")
  @Auth(AuthType.Cookie, AuthType.Bearer)
  @Roles(UserRole.SHOP)
  @UseInterceptors(FilesInterceptor("images", 5))
  @ApiFiles({ description: "images to upload", required: false })
  @ApiBody({ type: AddShopImagesDto })
  @ApiOperation({ summary: "Add shop images", operationId: "addShopImages" })
  @ApiNotFoundResponse()
  @ApiBadRequestResponse()
  @ApiUnauthorizedResponse()
  addShopImages(
    @UploadedFiles() images: Express.Multer.File[],
    @ActiveUser() user: ActiveUserData,
  ) {
    return this.shopsService.addImagesAsShopOwner({ images }, user);
  }

  @Get("owned")
  @Roles(UserRole.SHOP)
  @Auth(AuthType.Cookie, AuthType.Bearer)
  @ApiOperation({
    summary: "Get own shop",
    operationId: "getOwnShop",
  })
  @ApiOkResponse({ type: Shop })
  @ApiNotFoundResponse()
  @ApiBadRequestResponse()
  async getOwnShop(@ActiveUser() user: ActiveUserData): Promise<Shop> {
    const shop = await this.shopsService.findOneByUserId(user.sub);
    if (!shop) throw new NotFoundException();
    return shop;
  }

  @Get('/near')
  @Roles(UserRole.USER)
  @Auth(AuthType.Cookie, AuthType.Bearer)
  @ApiOperation({
    summary: 'Get all near shops',
    operationId: 'getNearbyShops',
  })
  @ApiOkResponse({ type: FindManyShopsDto })
  async getNearbyShops(
    @Query() params: FindNearShopsQueryDto = {},
  ): Promise<Shop[]> {
    const nearbyShops = await this.shopsService.findNearbyShops(params);
    return nearbyShops;
  }

  @Get()
  @Auth(AuthType.None)
  @ApiOperation({ summary: "Get all shops", operationId: "getShops" })
  @ApiOkResponse({ type: FindManyShopsDto })
  getShops(
    @Query() params: FindShopsQueryDto = {},
  ): Promise<FindManyResponse<Shop>> {
    return this.shopsService.findAll(params);
  }

  @Get("by-id/:id")
  @Auth(AuthType.None)
  @ApiOperation({
    summary: "Get shop by ID",
    operationId: "getShopById",
  })
  @ApiParam({ name: "id", type: String, format: "uuid" })
  @ApiOkResponse({ type: Shop })
  @ApiNotFoundResponse()
  @ApiBadRequestResponse()
  async getShopById(@Param("id", ParseUUIDPipe) id: string): Promise<Shop> {
    const shop = await this.shopsService.findOneById(id);
    if (!shop) throw new NotFoundException();
    return shop;
  }

  @Patch("owned")
  @Roles(UserRole.SHOP)
  @Auth(AuthType.Cookie, AuthType.Bearer)
  @ApiOperation({ summary: "Update shop", operationId: "updateOwnShop" })
  @ApiBody({ type: UpdateShopDto })
  @ApiOkResponse({ type: Shop })
  @ApiUnauthorizedResponse()
  @ApiNotFoundResponse()
  @ApiBadRequestResponse()
  async update(
    @Body() dto: UpdateShopDto,
    @ActiveUser() user: ActiveUserData,
  ): Promise<Shop> {
    return this.shopsService.updateAsShopOwner(dto, user);
  }

  @Delete("image/by-id/:id")
  @HttpCode(HttpStatus.NO_CONTENT)
  @Auth(AuthType.Cookie, AuthType.Bearer)
  @Roles(UserRole.SHOP, UserRole.ADMIN)
  @ApiOperation({
    summary: "Delete Shop Image by ID",
    operationId: "deleteShopImageById",
  })
  @ApiParam({ name: "id", type: Number })
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiNoContentResponse()
  @ApiUnauthorizedResponse()
  @ApiNotFoundResponse()
  @ApiBadRequestResponse()
  async deleteShopImageById(
    @Param("id") id: number,
    @ActiveUser() user: ActiveUserData,
  ): Promise<void> {
    await this.shopsService.removeImageById(id, user);
    return;
  }
}
