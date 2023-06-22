import {
  Body,
  Controller,
  Delete,
  Get,
  Inject,
  NotFoundException,
  Param,
  ParseUUIDPipe,
  Post,
  UseInterceptors,
} from '@nestjs/common';
import { ShopsService } from './shops.service';
import { CreateShopDto } from './dto/create-shop.dto';
import { Auth } from '../iam/decorators/auth.decorator';
import { AuthType } from '../iam/enums';
import { FilesInterceptor } from '@nestjs/platform-express';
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
import { Service } from 'src/services/entities/service.entity';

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
  @ApiOkResponse({ type: [Shop] })
  getShops(): Promise<Shop[]> {
    return this.shopsService.findAll();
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

  @Get(':id/services')
  @Auth(AuthType.None)
  @ApiOperation({
    summary: 'Get all services by id shop',
    operationId: 'getServicesByShopId',
  })
  @ApiParam({ name: 'id', type: String, format: 'uuid' })
  @ApiOkResponse({ type: Shop })
  @ApiNotFoundResponse({ description: 'Service not found' })
  @ApiBadRequestResponse({ description: 'Invalid ID in request' })
  async getServicesByShopId(@Param('id') id: string): Promise<Service[]> {
    try {
      const services = await this.shopsService.findServicesByShopId(id);
      return services;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw new NotFoundException('Shop not found');
      }
      throw error;
    }
  }
}
