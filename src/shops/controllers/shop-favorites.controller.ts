import { AuthType } from 'src/iam/enums';
import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiBody,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { ShopsService } from '../shops.service';
import { Auth } from 'src/iam/decorators/auth.decorator';
import { UserRole } from 'src/users/enums';
import { Roles } from 'src/iam/authorization/decorators/roles/roles.decorator';
import { ShopFavoriteDto } from '../dto/create-shop.dto';
import { ActiveUserData } from 'src/iam/interfaces/active-user-data.interface';
import { ActiveUser } from 'src/iam/decorators/active-user.decorator';
import { User } from 'src/users/entities/user.entity';
import { Shop } from '../entities/shop.entity';

@Controller('shops/favorites')
@ApiTags('Shop Favorites')
export class ShopFavoritesController {
  constructor(private readonly shopsService: ShopsService) {}

  @Post('fav')
  @Auth(AuthType.Cookie, AuthType.Bearer)
  @Roles(UserRole.USER)
  @ApiBody({ type: ShopFavoriteDto })
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Add shop fav', operationId: 'addShopToFavorites' })
  @ApiNotFoundResponse()
  @ApiBadRequestResponse()
  @ApiUnauthorizedResponse()
  async addFavoriteShop(
    @Body() shopFavoriteDto: ShopFavoriteDto,
    @ActiveUser() activeUser: ActiveUserData,
  ): Promise<User> {
    return this.shopsService.addFavoriteShop(
      activeUser,
      shopFavoriteDto.shopId,
    );
  }

  @Get('favorites')
  @Auth(AuthType.Cookie, AuthType.Bearer)
  @Roles(UserRole.USER)
  @ApiOperation({
    summary: 'Get favorite shops',
    operationId: 'getFavoriteShops',
  })
  @ApiBearerAuth()
  @ApiOkResponse({ type: [Shop] })
  @ApiUnauthorizedResponse()
  async getFavoriteShops(
    @ActiveUser() activeUser: ActiveUserData,
  ): Promise<Shop[]> {
    return this.shopsService.getFavoriteShops(activeUser);
  }

  @Delete('fav/:shopId')
  @Auth(AuthType.Cookie, AuthType.Bearer)
  @Roles(UserRole.USER)
  @ApiOperation({
    summary: 'Remove shop from favorites',
    operationId: 'removeShopFromFavorites',
  })
  @ApiBearerAuth()
  @ApiNotFoundResponse()
  @ApiUnauthorizedResponse()
  async removeFavoriteShop(
    @Param('shopId', ParseUUIDPipe) shopId: string,
    @ActiveUser() activeUser: ActiveUserData,
  ): Promise<void> {
    await this.shopsService.removeFavoriteShop(activeUser, shopId);
    return;
  }
}
