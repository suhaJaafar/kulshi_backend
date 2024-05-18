import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
} from "@nestjs/common";
import {
  ApiBody,
  ApiCreatedResponse,
  ApiNotAcceptableResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from "@nestjs/swagger";
import { AuthType, Tag, UserRole } from "@app/enums";
import { ShopsService } from "@app/services/shops.service";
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
import { ShopFavoriteDto } from "@app/dto/create-shop.dto";
import { ParseUUIDGenericPipe } from "@app/pipes";
import { GetShopsDto } from "@app/dto/get-shops.dto";

@Controller("shops/favorites")
@ApiTags(Tag.Favorites)
@Auth(AuthType.Cookie, AuthType.Bearer)
@Roles(UserRole.User)
@ApiUnauthorizedGenericResponse()
@ApiInternalServerErrorGenericResponse()
export class ShopFavoritesController {
  constructor(private readonly shopsService: ShopsService) {}

  @Post()
  @ApiBody({ type: ShopFavoriteDto })
  @ApiOperation({
    summary: "Add shop to favorites",
    operationId: "addShopToFavorites",
  })
  @ApiCreatedResponse()
  @ApiNotFoundGenericResponse()
  @ApiNotAcceptableResponse()
  @ApiBadRequestGenericResponse()
  async addFavoriteShop(
    @Body() shopFavoriteDto: ShopFavoriteDto,
    @ActiveUser() activeUser: ActiveUserData,
  ): Promise<void> {
    await this.shopsService.addFavoriteShop(activeUser, shopFavoriteDto.shopId);
  }

  @Get()
  @Roles(UserRole.User)
  @Auth(AuthType.Cookie, AuthType.Bearer)
  @ApiBadRequestGenericResponse()
  @ApiOperation({
    summary: "Get favorite shops",
    operationId: "getFavoriteShops",
  })
  @ApiOkResponse({ type: GetShopsDto, isArray: true })
  async getFavoriteShops(
    @ActiveUser() activeUser: ActiveUserData,
  ): Promise<GetShopsDto[]> {
    return this.shopsService.getFavoriteShops(activeUser);
  }

  @Get("by-id/:id")
  @Roles(UserRole.User)
  @Auth(AuthType.Cookie, AuthType.Bearer)
  @ApiNotFoundGenericResponse()
  @ApiOperation({
    summary: "Check if shop is added to favorites",
    operationId: "isShopAddedToFavorites",
  })
  @ApiParam({ name: "id", type: String, format: "uuid" })
  @ApiOkResponse({ type: Boolean })
  async isShopAddedToFavorites(
    @ActiveUser() activeUser: ActiveUserData,
    @Param("id", ParseUUIDGenericPipe) id: string,
  ): Promise<boolean> {
    return this.shopsService.checkShopIsFavorite(activeUser, id);
  }

  @Delete()
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: "Remove shop from favorites",
    operationId: "removeShopFromFavorites",
  })
  @ApiNoContentGenericResponse()
  @ApiNotFoundGenericResponse()
  async removeFavoriteShop(
    @Body() shopFavoriteDto: ShopFavoriteDto,
    @ActiveUser() activeUser: ActiveUserData,
  ): Promise<void> {
    await this.shopsService.removeFavoriteShop(
      activeUser,
      shopFavoriteDto.shopId,
    );
    return;
  }
}
