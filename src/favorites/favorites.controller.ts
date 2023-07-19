import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
} from '@nestjs/common';
import { FavoritesService } from './favorites.service';
import { CreateFavoriteDto } from './dto/create-favorite.dto';
import { UpdateFavoriteDto } from './dto/update-favorite.dto';
import { Favorite } from './entities/favorite.entity';
import {
  ApiCreatedResponse,
  ApiOkResponse,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import { AuthType } from 'src/iam/enums';
import { Auth } from 'src/iam/decorators/auth.decorator';
import { Roles } from 'src/iam/authorization/decorators/roles/roles.decorator';
import { UserRole } from 'src/users/enums';
import { Service } from 'src/services/entities/service.entity';
import { Shop } from 'src/shops/entities/shop.entity';

interface ShopServiceResponse {
  shops: Shop[];
  services: Service[];
}

@Controller('favorites')
@ApiTags('Favorites')
export class FavoritesController {
  constructor(private readonly favoritesService: FavoritesService) {}

  @Post(':userId')
  @Auth(AuthType.Cookie, AuthType.Bearer)
  @Roles(UserRole.ADMIN)
  @ApiCreatedResponse({ type: Favorite })
  async addFavorite(
    @Param('userId') userId: string,
    @Body() createFavoriteDto: CreateFavoriteDto,
  ): Promise<Favorite> {
    return this.favoritesService.addFavorite(userId, createFavoriteDto);
  }

  @Get(':userId')
  @Auth(AuthType.Cookie, AuthType.Bearer)
  @Roles(UserRole.ADMIN)
  @ApiOkResponse({ type: Favorite, isArray: true })
  @ApiQuery({ name: 'filterByShop', required: false, type: Boolean })
  @ApiQuery({ name: 'filterByService', required: false, type: Boolean })
  async getFavorites(
    @Param('userId') userId: string,
    @Query('filterByShop') filterByShop?: boolean,
    @Query('filterByService') filterByService?: boolean,
  ): Promise<Favorite[]> {
    return this.favoritesService.getFavorites(
      userId,
      filterByShop,
      filterByService,
    );
  }
}
