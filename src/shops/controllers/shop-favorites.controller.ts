import {
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
} from "@nestjs/common";
import {
  ApiCreatedResponse,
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
  ApiConflictGenericResponse,
  ApiInternalServerErrorGenericResponse,
  ApiNoContentGenericResponse,
  ApiUnauthorizedGenericResponse,
  Auth,
  Roles,
} from "@app/decorators";
import { ParseUUIDGenericPipe } from "@app/pipes";
import { GetShopsDto } from "@app/dto/get-shops.dto";
import { ShopFavoriteStatusDto } from "@app/dto/shop-favorite-status.dto";

@Controller("shops/favorites")
@ApiTags(Tag.Favorites)
@Auth(AuthType.Cookie, AuthType.Bearer)
@Roles(UserRole.User)
@ApiUnauthorizedGenericResponse()
@ApiInternalServerErrorGenericResponse()
export class ShopFavoritesController {
  constructor(private readonly shopsService: ShopsService) {}

  @Post(":id")
  @ApiOperation({
    summary: "Add shop to favorites",
    operationId: "addShopToFavorites",
  })
  @ApiParam({ name: "id", type: String, format: "uuid" })
  @ApiCreatedResponse()
  @ApiConflictGenericResponse()
  @ApiBadRequestGenericResponse()
  async addFavoriteShop(
    @Param("id", ParseUUIDGenericPipe) id: string,
    @ActiveUser() activeUser: ActiveUserData,
  ): Promise<void> {
    await this.shopsService.addFavoriteShop(activeUser, id);
  }

  @Get()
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

  @Get(":id")
  @ApiOperation({
    summary: "Check if shop is added to favorites",
    operationId: "isShopAddedToFavorites",
  })
  @ApiParam({ name: "id", type: String, format: "uuid" })
  @ApiOkResponse({ type: ShopFavoriteStatusDto })
  @ApiBadRequestGenericResponse()
  async isShopAddedToFavorites(
    @ActiveUser() activeUser: ActiveUserData,
    @Param("id", ParseUUIDGenericPipe) id: string,
  ): Promise<ShopFavoriteStatusDto> {
    const isFavorite = await this.shopsService.checkShopIsFavorite(
      activeUser,
      id,
    );
    return { isFavorite };
  }

  @Delete(":id")
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: "Remove shop from favorites",
    operationId: "removeShopFromFavorites",
  })
  @ApiParam({ name: "id", type: String, format: "uuid" })
  @ApiNoContentGenericResponse()
  @ApiBadRequestGenericResponse()
  async removeFavoriteShop(
    @Param("id", ParseUUIDGenericPipe) id: string,
    @ActiveUser() activeUser: ActiveUserData,
  ): Promise<void> {
    await this.shopsService.removeFavoriteShop(activeUser, id);
    return;
  }
}
