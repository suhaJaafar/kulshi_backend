import { AuthType } from 'src/iam/enums';
import {
  Body,
  Controller,
  Delete,
  Get,
  Post,
  HttpCode,
  HttpStatus,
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
  ApiAcceptedResponse,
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
@Auth(AuthType.Cookie, AuthType.Bearer)
@Roles(UserRole.USER)
@ApiBearerAuth()
@ApiUnauthorizedResponse()
export class ShopFavoritesController {
  constructor(private readonly shopsService: ShopsService) {}

  @Post()
  @HttpCode(HttpStatus.ACCEPTED)
  @ApiBody({ type: ShopFavoriteDto })
  @ApiOperation({
    summary: 'Add shop to favorites',
    operationId: 'addShopToFavorites',
  })
  @ApiAcceptedResponse()
  @ApiNotFoundResponse()
  @ApiBadRequestResponse()
  async addFavoriteShop(
    @Body() shopFavoriteDto: ShopFavoriteDto,
    @ActiveUser() activeUser: ActiveUserData,
  ): Promise<User> {
    return this.shopsService.addFavoriteShop(
      activeUser,
      shopFavoriteDto.shopId,
    );
  }

  @Get()
  @ApiOperation({
    summary: 'Get favorite shops',
    operationId: 'getFavoriteShops',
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
    summary: 'Remove shop from favorites',
    operationId: 'removeShopFromFavorites',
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
