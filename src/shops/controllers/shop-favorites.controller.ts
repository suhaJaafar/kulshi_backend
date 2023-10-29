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
  ApiAcceptedResponse,
  ApiBadRequestResponse,
  ApiBody,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from "@nestjs/swagger";
import { AuthType, UserRole } from "@app/enums";
import { ShopsService } from "@app/services/shops.service";
import { ActiveUser, Auth, Roles } from "@app/decorators";
import { ShopFavoriteDto } from "@app/dto/create-shop.dto";
import { Shop } from "@app/entities/shop.entity";

@Controller("shops/favorites")
@ApiTags("Favorites")
@Auth(AuthType.Cookie, AuthType.Bearer)
@Roles(UserRole.USER)
@ApiUnauthorizedResponse()
export class ShopFavoritesController {
  constructor(private readonly shopsService: ShopsService) {}

  @Post()
  @HttpCode(HttpStatus.ACCEPTED)
  @ApiBody({ type: ShopFavoriteDto })
  @ApiOperation({
    summary: "Add shop to favorites",
    operationId: "addShopToFavorites",
  })
  @ApiAcceptedResponse()
  @ApiNotFoundResponse()
  @ApiBadRequestResponse()
  async addFavoriteShop(
    @Body() shopFavoriteDto: ShopFavoriteDto,
    @ActiveUser() activeUser: ActiveUserData,
  ): Promise<void> {
    await this.shopsService.addFavoriteShop(activeUser, shopFavoriteDto.shopId);
  }

  @Get()
  @Roles(UserRole.USER, UserRole.SHOP, UserRole.ADMIN)
  @Auth(AuthType.Cookie, AuthType.Bearer)
  @ApiNotFoundResponse()
  @ApiBadRequestResponse()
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
  @HttpCode(HttpStatus.ACCEPTED)
  @ApiOperation({
    summary: "Remove shop from favorites",
    operationId: "removeShopFromFavorites",
  })
  @ApiAcceptedResponse()
  @ApiNotFoundResponse()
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
