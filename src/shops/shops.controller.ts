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
} from '@nestjs/common';
import { ShopsService } from './shops.service';
import { Auth } from '../iam/decorators/auth.decorator';
import { AuthType } from '../iam/enums';
import { FilesInterceptor } from '@nestjs/platform-express';
import { Shop } from './entities/shop.entity';
import { Roles } from '../iam/authorization/decorators/roles/roles.decorator';
import { UserRole } from '../users/enums';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiBody,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { UpdateShopDto } from './dto/update-shop.dto';
import { ActiveUserData } from 'src/iam/interfaces/active-user-data.interface';
import { ActiveUser } from 'src/iam/decorators/active-user.decorator';
import { ApiFiles } from 'src/common/decorators/api-file.decorator';
import { AddShopImagesDto } from './dto/add-shop-images.dto';
import {
  FindManyShopsDto,
  FindShopsQueryDto,
} from './dto/find-shops-query.dto';
import { ViewService } from 'src/views/views.service';
import { CategoriesService } from 'src/categories/categories.service';
import { Category } from 'src/categories/entities/category.entity';

@Controller('shops')
@ApiTags('Shops')
export class ShopsController {
  constructor(
    private readonly shopsService: ShopsService,
    private readonly viewsService: ViewService,
    private readonly categoriesService: CategoriesService,
  ) {}

  @Post('images')
  @Auth(AuthType.Cookie, AuthType.Bearer)
  @Roles(UserRole.SHOP)
  @UseInterceptors(FilesInterceptor('images', 5))
  @ApiFiles({ description: 'images to upload', required: false })
  @ApiBody({ type: AddShopImagesDto })
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Add shop images', operationId: 'addShopImages' })
  @ApiNotFoundResponse()
  @ApiBadRequestResponse()
  @ApiUnauthorizedResponse()
  addShopImages(
    @UploadedFiles() images: Express.Multer.File[],
    @ActiveUser() user: ActiveUserData,
  ) {
    return this.shopsService.addImagesAsShopOwner({ images }, user);
  }

  @Get()
  @Auth(AuthType.None)
  @ApiOperation({ summary: 'Get all shops', operationId: 'getShops' })
  @ApiOkResponse({ type: FindManyShopsDto })
  async getShops(
    @Query() params: FindShopsQueryDto = {},
  ): Promise<FindManyResponse<Shop>> {
    if (
      Array.isArray(params.categoriesIds) &&
      params.categoriesIds.length > 0
    ) {
      const category = (await this.categoriesService.findOneById(
        params.categoriesIds[0],
      )) as Category;

      await this.viewsService.increaseTotalViews(category, {
        viewsTotal: 1,
        viewsWeekly: 1,
      });
    }

    return this.shopsService.findAll(params);
  }

  @Get('owned')
  @Roles(UserRole.SHOP)
  @Auth(AuthType.Cookie, AuthType.Bearer)
  @ApiOperation({
    summary: 'Get own shop',
    operationId: 'getOwnShop',
  })
  @ApiOkResponse({ type: Shop })
  @ApiNotFoundResponse()
  @ApiBadRequestResponse()
  async getOwnShop(@ActiveUser() user: ActiveUserData): Promise<Shop> {
    const shop = await this.shopsService.findOneByUserId(user.sub);
    if (!shop) throw new NotFoundException();
    return shop;
  }

  @Get('by-id/:id')
  @Auth(AuthType.None)
  @ApiOperation({
    summary: 'Get shop by ID',
    operationId: 'getShopById',
  })
  @ApiParam({ name: 'id', type: String, format: 'uuid' })
  @ApiOkResponse({ type: Shop })
  @ApiNotFoundResponse()
  @ApiBadRequestResponse()
  async getShopById(@Param('id', ParseUUIDPipe) id: string): Promise<Shop> {
    const shop = await this.shopsService.findOneById(id);
    if (!shop) throw new NotFoundException();
    if (shop) {
      await this.viewsService.increaseTotalViews(shop, {
        viewsTotal: 1,
        viewsWeekly: 1,
      });
    }
    return shop;
  }

  @Patch('owned')
  @Roles(UserRole.SHOP)
  @Auth(AuthType.Cookie, AuthType.Bearer)
  @ApiOperation({ summary: 'Update shop', operationId: 'updateOwnShop' })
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

  @Delete('image/by-id/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @Auth(AuthType.Cookie, AuthType.Bearer)
  @Roles(UserRole.SHOP, UserRole.ADMIN)
  @ApiOperation({
    summary: 'Delete Shop Image by ID',
    operationId: 'deleteShopImageById',
  })
  @ApiParam({ name: 'id', type: Number })
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiNoContentResponse()
  @ApiUnauthorizedResponse()
  @ApiNotFoundResponse()
  @ApiBadRequestResponse()
  async deleteShopImageById(
    @Param('id') id: number,
    @ActiveUser() user: ActiveUserData,
  ): Promise<void> {
    await this.shopsService.removeImageById(id, user);
    return;
  }
}
