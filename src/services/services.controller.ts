import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseInterceptors,
  UploadedFile,
  Query,
  ParseIntPipe,
} from '@nestjs/common';
import { FindAllOptions, ServicesService } from './services.service';
import { CreateServiceDto } from './dto/create-service.dto';
import { UpdateServiceDto } from './dto/update-service.dto';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiBadRequestResponse,
  ApiBody,
  ApiCookieAuth,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { AuthType } from 'src/iam/enums';
import { Auth } from 'src/iam/decorators/auth.decorator';
import { Service } from './entities/service.entity';
import { ApiFile } from 'src/common/decorators/api-file.decorator';
import { UserRole } from 'src/users/enums';
import { Roles } from 'src/iam/authorization/decorators/roles/roles.decorator';

@Controller('services')
@ApiTags('Services')
// @Auth(AuthType.Cookie, AuthType.Bearer)
// @Roles(UserRole.ADMIN, UserRole.SHOP)
// @ApiCookieAuth()
// @ApiUnauthorizedResponse({ description: 'Unauthorized' })
export class ServicesController {
  constructor(private readonly servicesService: ServicesService) {}

  @Post()
//   @Roles(UserRole.ADMIN, UserRole.SHOP)
@Auth(AuthType.None)
  @UseInterceptors(FileInterceptor('cover'))
  @ApiFile({ description: 'Image to upload', required: true })
  @ApiOperation({ summary: 'Create services', operationId: 'createServices' })
  @ApiBody({ type: CreateServiceDto })
  @ApiCreatedResponse({ type: Service })
//   @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  @ApiBadRequestResponse({ description: 'Invalid request body' })
  create(
    @Body() createServiceDto: CreateServiceDto,
    @UploadedFile() coverImage: Express.Multer.File,
    @Body('shopId') shopId: string,
  ) {
    return this.servicesService.create(createServiceDto, coverImage, shopId);
  }

  @Get()
  @Auth(AuthType.None)
  @ApiOperation({ summary: 'Get services', operationId: 'getServices' })
  @ApiOkResponse({
    description: 'Services fetched successfully',
    type: [Service],
  })
  async getServices(
    @Query() options: FindAllOptions = { AVAILABLE: true },
  ): Promise<Service[]> {
    const services = await this.servicesService.findAll(options);
    return services;
  }

  @Get('by-id/:id')
  @Auth(AuthType.None)
  @ApiOperation({
    summary: 'Get a service by ID',
    operationId: 'getServiceById',
  })
  @ApiOkResponse({ description: 'Service fetched successfully', type: Service })
  @ApiNotFoundResponse({ description: 'Service not found' })
  async findOneById(@Param('id', ParseIntPipe) id: number): Promise<Service> {
    return this.servicesService.findOneById(id);
  }

  
  @Patch(':id')
  // @Roles(UserRole.ADMIN, UserRole.SHOP)
  @Auth(AuthType.None)
  @UseInterceptors(FileInterceptor('cover'))
  @ApiFile({ description: 'Image to upload', required: true })
  @ApiOperation({ summary: 'Update service', operationId: 'updateService' })
  @ApiBody({ type: UpdateServiceDto })
  @ApiOkResponse({ description: 'Service updated successfully', type: Service })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  @ApiNotFoundResponse({ description: 'Service not found' })
  @ApiBadRequestResponse({ description: 'Invalid request body' })
  async update(
    @Param('id') id: number,
    @Body() updateServiceDto: UpdateServiceDto,
    @UploadedFile() coverImage: Express.Multer.File,
  ): Promise<Service> {
    return this.servicesService.updateService(id, updateServiceDto, coverImage);
  }


  @Delete('by-id/:id')
  @Roles(UserRole.ADMIN, UserRole.SHOP)
  @ApiOperation({
    summary: 'Remove Service by ID',
    operationId: 'removeServiceById',
  })
  @ApiParam({ name: 'id', type: Number })
  @ApiNoContentResponse({ description: 'Service removed successfully' })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  @ApiNotFoundResponse({ description: 'Service not found' })
  @ApiBadRequestResponse({ description: 'Invalid ID in request' })
  async removeServiceById(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<void> {
    await this.servicesService.removeById(id);
  }
}
