import {
  Body,
  Controller,
  Delete,
  Get,
  Inject,
  Param,
  ParseIntPipe,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { ShopsService } from './shops.service';
import { CreateShopDto } from './dto/create-shop.dto';
import { Auth } from '../iam/decorators/auth.decorator';
import { AuthType } from '../iam/enums';
import { FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import { CloudinaryService } from '../cloudinary/cloudinary.service';
import { CLOUDINARY_PROVIDER } from '../cloudinary/cloudinary.provider';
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
import { findManyDto } from '../common/dto/find-many.dto';
import { FindShopsQueryDto } from './dto/find-shops-query.dto';
import { ApiFile } from 'src/common/decorators/api-file.decorator';
import { ParseFilePipe } from 'src/common/pipes/parse-file-pipe/parse-file.pipe';
import {
  FindManyShopsDto,
  FindShopsQueryDto,
} from './dto/find-shops-query.dto';

@Controller('shops')
@ApiTags('Shops')
export class ShopsController {
  constructor(
    private readonly shopsService: ShopsService,
    @Inject(CLOUDINARY_PROVIDER)
    private readonly cloudinaryService: CloudinaryService,
  ) {}

  @Post()
  @Auth(AuthType.Cookie, AuthType.Bearer)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create shop', operationId: 'createShop' })
  @ApiBody({ type: CreateShopDto })
  @ApiCreatedResponse({ type: Shop })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  @ApiBadRequestResponse({ description: 'Invalid request body' })
  @UseInterceptors(FilesInterceptor('imageFiles'))
  async createShop(@Body() createShopDto: CreateShopDto) {
    return await this.shopsService.create(createShopDto);
  }

  @Get()
  @Auth(AuthType.None)
  @ApiOperation({ summary: 'Get all shops', operationId: 'getShops' })
  @ApiOkResponse({ type: FindManyShopsDto })
  getShops(
    @Query() params?: FindShopsQueryDto,
  ): Promise<FindManyResponse<Shop>> {
    return this.shopsService.findAll(params);
  }

  @Get('by-id/:id')
  @Auth(AuthType.None)
  @ApiOperation({
    summary: 'Get shop by id',
    operationId: 'getShopById',
  })
  @ApiParam({ name: 'id', type: String, format: 'uuid' })
  @ApiOkResponse({ type: Shop })
  @ApiNotFoundResponse({ description: 'Shop not found' })
  @ApiBadRequestResponse({ description: 'Invalid ID in request' })
  getShopById(@Param('id', ParseUUIDPipe) id: string): Promise<Shop> {
    return this.shopsService.findOneById(id);
  }

  //   @Patch('by-shop-admin/:id')
  //   @Auth(AuthType.Cookie, AuthType.Bearer)
  //   @Roles(UserRole.SHOP, UserRole.ADMIN)
  //   @ApiOperation({
  //     summary: 'Update a shop by ID',
  //     operationId: 'updateShopById',
  //   })
  //   @ApiParam({ name: 'id', format: 'uuid' })
  //   @ApiOkResponse({ type: Shop })
  //   @ApiNotFoundResponse({ description: 'Shop not found' })
  //   async updateShop(
  //     @Param('id') id: string,
  //     @Body() updateShopDto: UpdateShopDto,
  //     @ActiveUser() user: ActiveUserData,
  //   ): Promise<Shop> {
  //     const { sub: userId, roles: userRoles } = user;
  //     const userRole = userRoles[0];
  //     return this.shopsService.update(id, updateShopDto, userId, userRole);
  //   }

  @Patch('by-id/:id')
  @Roles(UserRole.SHOP, UserRole.ADMIN)
  @UseInterceptors(FileInterceptor('cover'))
  @ApiFile({ description: 'Image to upload', required: true })
  @ApiOperation({ summary: 'Update shop', operationId: 'updateShopById' })
  @ApiParam({ name: 'id', type: String })
  @ApiBody({ type: UpdateShopDto })
  @ApiOkResponse({ description: 'Shop updated successfully', type: Shop })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  @ApiNotFoundResponse({ description: 'Shop not found' })
  @ApiBadRequestResponse({ description: 'Invalid request body' })
  async update(
    @Param('id', ParseIntPipe) id: string,
    @Body() updateServiceDto: UpdateShopDto,
    @UploadedFile(new ParseFilePipe({ fileIsRequired: false }))
    cover: Express.Multer.File,
    images: Express.Multer.File,
    @ActiveUser() user: ActiveUserData,
  ): Promise<Shop> {
    const isAdmin = user.roles.includes(UserRole.ADMIN);
    const dto = { ...updateServiceDto, cover, images };
    if (isAdmin) {
      return this.shopsService.updateShopById(id, dto);
    }
    return this.shopsService.updateShopByIdAndOwner(id, dto, user);
  }

  @Delete('by-id/:id')
  @Auth(AuthType.Cookie, AuthType.Bearer)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Remove shop by id',
    operationId: 'removeShop',
  })
  @ApiParam({ name: 'id', type: String, format: 'uuid' })
  @ApiNoContentResponse()
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  @ApiNotFoundResponse({ description: 'Shop not found' })
  @ApiBadRequestResponse({ description: 'Invalid ID in request' })
  removeShop(@Param('id', ParseUUIDPipe) id: string): Promise<void> {
    return this.shopsService.removeById(id);
  }
}
