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
import { CreateShopDto } from './dto/create-shop.dto';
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
  ApiCreatedResponse,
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
import {
  FindManyShopsDto,
  FindShopsQueryDto,
} from './dto/find-shops-query.dto';
import { AddShopImagesDto } from './dto/add-shop-images.dto';

@Controller('shops')
@ApiTags('Shops')
export class ShopsController {
  constructor(private readonly shopsService: ShopsService) {}

  @Post()
  @Auth(AuthType.Cookie, AuthType.Bearer)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create shop', operationId: 'createShop' })
  @ApiBody({ type: CreateShopDto })
  @ApiCreatedResponse({ type: Shop })
  @ApiUnauthorizedResponse()
  @ApiBadRequestResponse()
  @UseInterceptors(FilesInterceptor('imageFiles'))
  async createShop(@Body() createShopDto: CreateShopDto) {
    return await this.shopsService.create(createShopDto);
  }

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
    return this.shopsService.addImagesAsAdmin({ images }, user);
  }

  @Get()
  @Auth(AuthType.None)
  @ApiOperation({ summary: 'Get all shops', operationId: 'getShops' })
  @ApiOkResponse({ type: FindManyShopsDto })
  getShops(
    @Query() params: FindShopsQueryDto = {},
  ): Promise<FindManyResponse<Shop>> {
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
    return this.shopsService.updateShopAsAdmin(dto, user);
  }

  @Patch('by-id/:id')
  @Roles(UserRole.ADMIN)
  @Auth(AuthType.Cookie, AuthType.Bearer)
  @ApiOperation({ summary: 'Update shop by Id', operationId: 'updateShopById' })
  @ApiParam({ name: 'id', type: String })
  @ApiBody({ type: UpdateShopDto })
  @ApiOkResponse({ type: Shop })
  @ApiUnauthorizedResponse()
  @ApiNotFoundResponse()
  @ApiBadRequestResponse()
  async updateById(
    @Param('id') id: string,
    @Body() dto: UpdateShopDto,
  ): Promise<Shop> {
    return this.shopsService.updateShopById(id, dto);
  }

  @Delete('by-id/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @Auth(AuthType.Cookie, AuthType.Bearer)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Remove shop by ID',
    operationId: 'removeShop',
  })
  @ApiParam({ name: 'id', type: String, format: 'uuid' })
  @ApiNoContentResponse()
  @ApiUnauthorizedResponse()
  @ApiNotFoundResponse()
  @ApiBadRequestResponse()
  async removeShop(@Param('id', ParseUUIDPipe) id: string): Promise<void> {
    await this.shopsService.removeById(id);
    return;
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
