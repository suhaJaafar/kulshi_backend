import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  NotFoundException,
  Param,
  Patch,
  Post,
  Query,
  UploadedFiles,
  UseInterceptors,
} from "@nestjs/common";
import {
  ApiBody,
  ApiCreatedResponse,
  ApiForbiddenResponse,
  ApiNotAcceptableResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from "@nestjs/swagger";
import { FilesInterceptor } from "@nestjs/platform-express";
import { ShopsService } from "@app/services/shops.service";
import { AuthType, Tag, UserRole } from "@app/enums";
import { Shop } from "@app/entities/shop.entity";
import { UpdateShopDto } from "@app/dto/update-shop.dto";
import {
  ActiveUser,
  ApiBadRequestGenericResponse,
  ApiFiles,
  ApiInternalServerErrorGenericResponse,
  ApiNoContentGenericResponse,
  ApiNotFoundGenericResponse,
  ApiUnauthorizedGenericResponse,
  Auth,
  Roles,
} from "@app/decorators";
import { AddShopImagesDto } from "@app/dto/add-shop-images.dto";
import {
  FindManyShopsDto,
  FindNearShopsQueryDto,
  FindShopsQueryDto,
} from "@app/dto/find-shops-query.dto";
import { ParseFileGenericPipe, ParseUUIDGenericPipe } from "@app/pipes";
import { ViewsService } from "@app/services/views.service";
import { CategoriesService } from "@app/services/categories.service";
import { AddShopPhoneNumberDto } from "@app/dto/add-shop-phone-number.dto";
import { RemoveShopPhoneNumberDto } from "@app/dto/remove-shop-phone-number.dto";
import { GetShopsDto, GetShopsQueryDto } from "@app/dto/get-shops.dto";
import { ShopInfoDto } from "@app/dto/shop-info.dto";
import { ShopDetailedDto } from "@app/dto/shop-detailed.dto";

@Controller("shops")
@ApiTags(Tag.Shops)
@ApiInternalServerErrorGenericResponse()
export class ShopsController {
  constructor(
    private readonly shopsService: ShopsService,
    private readonly viewsService: ViewsService,
    private readonly categoriesService: CategoriesService,
  ) {}

  @Post("images")
  @Auth(AuthType.Cookie, AuthType.Bearer)
  @Roles(UserRole.Shop)
  @UseInterceptors(FilesInterceptor("images", 5))
  @ApiFiles({ description: "images to upload", required: false })
  @ApiBody({ type: AddShopImagesDto })
  @ApiOperation({ summary: "Add shop images", operationId: "addShopImages" })
  @ApiNotFoundGenericResponse()
  @ApiBadRequestGenericResponse()
  @ApiUnauthorizedGenericResponse()
  addShopImages(
    @UploadedFiles(ParseFileGenericPipe) images: Express.Multer.File[],
    @ActiveUser() user: ActiveUserData,
  ) {
    return this.shopsService.addImagesAsShopOwner({ images }, user);
  }

  @Post("phone-number")
  @Auth(AuthType.Cookie, AuthType.Bearer)
  @Roles(UserRole.Shop)
  @ApiBody({ type: AddShopPhoneNumberDto })
  @ApiOperation({
    summary: "Add shop phone number",
    operationId: "addShopPhoneNumber",
  })
  @ApiCreatedResponse({ type: Shop })
  @ApiUnauthorizedGenericResponse()
  @ApiBadRequestGenericResponse()
  addShopPhoneNumber(
    @Body() dto: AddShopPhoneNumberDto,
    @ActiveUser() user: ActiveUserData,
  ): Promise<Shop> {
    return this.shopsService.addPhoneNumber(dto, user);
  }

  @Get("own/info")
  @Roles(UserRole.Shop)
  @Auth(AuthType.Cookie, AuthType.Bearer)
  @ApiOperation({
    summary: "Get own shop info",
    operationId: "getOwnShopInfo",
  })
  @ApiOkResponse({ type: ShopInfoDto })
  @ApiNotFoundGenericResponse()
  @ApiBadRequestGenericResponse()
  async getOwnShopInfo(
    @ActiveUser() user: ActiveUserData,
  ): Promise<ShopInfoDto> {
    const shop = await this.shopsService.findOneByUserId(user.sub, {
      select: ShopInfoDto.Select,
      relations: ShopInfoDto.Relations,
    });
    if (!shop) throw new NotFoundException();
    return ShopInfoDto.fromEntity(shop);
  }

  @Get("own")
  @Auth(AuthType.None)
  @ApiOperation({
    summary: "Get shop by ID",
    operationId: "getOwnShop",
  })
  @ApiOkResponse({ type: ShopDetailedDto })
  @ApiNotFoundGenericResponse()
  @ApiBadRequestGenericResponse()
  async getOwnShop(
    @ActiveUser() user: ActiveUserData,
  ): Promise<ShopDetailedDto> {
    const shop = await this.shopsService.findOneByUserId(user.sub, {
      select: ShopDetailedDto.Select,
      relations: ShopDetailedDto.Relations,
    });
    if (!shop) throw new NotFoundException();
    return ShopDetailedDto.fromEntity(shop);
  }

  @Get("/nearby")
  @Roles(UserRole.User)
  @Auth(AuthType.Cookie, AuthType.Bearer)
  @ApiOperation({
    summary: "Get all near shops",
    operationId: "getNearbyShops",
  })
  @ApiOkResponse({ type: FindManyShopsDto })
  async getNearbyShops(
    @Query() params: FindNearShopsQueryDto,
  ): Promise<Shop[]> {
    return await this.shopsService.findNearbyShops(params);
  }

  @Get()
  @Auth(AuthType.None)
  @ApiOperation({ summary: "Get all shops", operationId: "getShops" })
  @ApiOkResponse({ type: FindManyShopsDto })
  async getShops(
    @Query() params: GetShopsQueryDto = {},
  ): Promise<FindManyResponse<GetShopsDto>> {
    if (params.categoriesIds) {
      const categories = await this.categoriesService.findAllByIds(
        params.categoriesIds,
      );

      if (categories?.length > 0) {
        await this.viewsService.recordViewOf(categories, "category");
      }
    }

    return this.shopsService.findAll(params);
  }

  @Get("admin")
  @Roles(UserRole.Admin)
  @Auth(AuthType.Bearer, AuthType.Cookie)
  @ApiOperation({
    summary: "Get all shops as admin",
    operationId: "getShopsAsAdmin",
  })
  @ApiOkResponse({ type: FindManyShopsDto })
  async getShopsAsAdmin(
    @Query() params: FindShopsQueryDto = {},
  ): Promise<FindManyResponse<GetShopsDto>> {
    if (params.categoriesIds) {
      const categories = await this.categoriesService.findAllByIds(
        params.categoriesIds,
      );

      if (categories?.length > 0) {
        await this.viewsService.recordViewOf(categories, "category");
      }
    }
    return this.shopsService.findAll(params, true);
  }

  @Get("by-id/:id")
  @Auth(AuthType.None)
  @ApiOperation({
    summary: "Get shop by ID",
    operationId: "getShopById",
  })
  @ApiParam({ name: "id", type: String, format: "uuid" })
  @ApiOkResponse({ type: ShopDetailedDto })
  @ApiNotFoundGenericResponse()
  @ApiBadRequestGenericResponse()
  async getShopById(
    @Param("id", ParseUUIDGenericPipe) id: string,
  ): Promise<ShopDetailedDto> {
    const shop = await this.shopsService.getShopDetails(id);
    if (!shop) throw new NotFoundException();
    await this.viewsService.recordViewOf([shop], "shop");
    return shop;
  }

  @Get("admin/by-id/:id")
  @Roles(UserRole.Admin)
  @Auth(AuthType.Bearer, AuthType.Cookie)
  @ApiOperation({
    summary: "Get shop by ID as admin",
    operationId: "getShopByIdAsAdmin",
  })
  @ApiParam({ name: "id", type: String, format: "uuid" })
  @ApiOkResponse({ type: ShopDetailedDto })
  @ApiNotFoundGenericResponse()
  @ApiBadRequestGenericResponse()
  async getShopByIdAsAdmin(
    @Param("id", ParseUUIDGenericPipe) id: string,
  ): Promise<ShopDetailedDto> {
    const shop = await this.shopsService.getShopDetails(id, true);
    if (!shop) throw new NotFoundException();
    await this.viewsService.recordViewOf([shop], "shop");
    return shop;
  }

  @Patch("own")
  @Roles(UserRole.Shop)
  @Auth(AuthType.Cookie, AuthType.Bearer)
  @ApiOperation({ summary: "Update shop", operationId: "updateOwnShop" })
  @ApiBody({ type: UpdateShopDto })
  @ApiOkResponse({ type: ShopInfoDto })
  @ApiUnauthorizedGenericResponse()
  @ApiNotFoundGenericResponse()
  @ApiNotAcceptableResponse()
  @ApiBadRequestGenericResponse()
  async update(
    @Body() dto: UpdateShopDto,
    @ActiveUser() user: ActiveUserData,
  ): Promise<ShopInfoDto> {
    return this.shopsService.updateAsShopOwner(dto, user);
  }

  @Delete("phone-number")
  @HttpCode(HttpStatus.NO_CONTENT)
  @Roles(UserRole.Shop)
  @Auth(AuthType.Cookie, AuthType.Bearer)
  @ApiOperation({
    summary: "Delete shop phone number",
    operationId: "deleteShopPhoneNumber",
  })
  @ApiNoContentGenericResponse()
  @ApiForbiddenResponse()
  @ApiUnauthorizedGenericResponse()
  @ApiBadRequestGenericResponse()
  async deletePhoneNumber(
    @Body() dto: RemoveShopPhoneNumberDto,
    @ActiveUser() user: ActiveUserData,
  ): Promise<void> {
    await this.shopsService.removePhoneNumber(dto, user);
  }

  @Delete("image/by-id/:id")
  @HttpCode(HttpStatus.NO_CONTENT)
  @Auth(AuthType.Cookie, AuthType.Bearer)
  @Roles(UserRole.Shop, UserRole.Admin)
  @ApiOperation({
    summary: "Delete Shop Image by ID",
    operationId: "deleteShopImageById",
  })
  @ApiParam({ name: "id", type: "integer" })
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiNoContentGenericResponse()
  @ApiUnauthorizedGenericResponse()
  @ApiNotFoundGenericResponse()
  @ApiBadRequestGenericResponse()
  async deleteShopImageById(
    @Param("id") id: number,
    @ActiveUser() user: ActiveUserData,
  ): Promise<void> {
    await this.shopsService.removeImageById(id, user);
    return;
  }
}
