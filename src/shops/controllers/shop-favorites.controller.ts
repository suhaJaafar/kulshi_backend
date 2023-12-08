import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Post,
} from "@nestjs/common";
import {
  ApiBody,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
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
import { Shop } from "@app/entities/shop.entity";

@Controller("shops/favorites")
@ApiTags(Tag.Favorites)
@Auth(AuthType.Cookie, AuthType.Bearer)
@Roles(UserRole.USER)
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
  @ApiBadRequestGenericResponse()
  async addFavoriteShop(
    @Body() shopFavoriteDto: ShopFavoriteDto,
    @ActiveUser() activeUser: ActiveUserData,
  ): Promise<void> {
    await this.shopsService.addFavoriteShop(activeUser, shopFavoriteDto.shopId);
  }

  @Get()
  @Roles(UserRole.USER)
  @Auth(AuthType.Cookie, AuthType.Bearer)
  @ApiNotFoundGenericResponse()
  @ApiBadRequestGenericResponse()
  @ApiOperation({
    summary: "Get favorite shops",
    operationId: "getFavoriteShops",
  })
  @ApiOkResponse({ type: [Shop] })
  async getFavoriteShops(
    @ActiveUser() activeUser: ActiveUserData,
  ): Promise<Shop[]> {
    return this.shopsService.getFavoriteShops(activeUser);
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
