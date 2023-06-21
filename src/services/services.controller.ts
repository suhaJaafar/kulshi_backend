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
  BadRequestException,
} from '@nestjs/common';
import { ServicesService } from './services.service';
import {
  CreateServiceDto,
  CreateServiceFormDataDto,
} from './dto/create-service.dto';
import {
  UpdateServiceDto,
  UpdateServiceFormDataDto,
} from './dto/update-service.dto';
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
  ApiQuery,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { AuthType } from 'src/iam/enums';
import { Auth } from 'src/iam/decorators/auth.decorator';
import { Service } from './entities/service.entity';
import { ApiFile } from 'src/common/decorators/api-file.decorator';
import { UserRole } from 'src/users/enums';
import { Roles } from 'src/iam/authorization/decorators/roles/roles.decorator';
import { ActiveUserData } from 'src/iam/interfaces/active-user-data.interface';
import { ActiveUser } from 'src/iam/decorators/active-user.decorator';
import { FileValidatorInterceptor } from '../common/interceptors/file-validator/file-validator.interceptor';

@Controller('services')
@ApiTags('Services')
@Auth(AuthType.Cookie, AuthType.Bearer)
@Roles(UserRole.SHOP)
@ApiCookieAuth()
@ApiUnauthorizedResponse({ description: 'Unauthorized' })
export class ServicesController {
  constructor(private readonly servicesService: ServicesService) {}

  @Post()
  @Roles(UserRole.SHOP)
  @UseInterceptors(FileInterceptor('cover'), FileValidatorInterceptor)
  @ApiFile({ description: 'Image to upload', required: true })
  @ApiOperation({ summary: 'Create services', operationId: 'createServices' })
  @ApiBody({ type: CreateServiceDto })
  @ApiCreatedResponse({ type: Service })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  @ApiBadRequestResponse({ description: 'Invalid request body' })
  async create(
    @UploadedFile() cover: Express.Multer.File,
    @Body() createServiceDto: CreateServiceFormDataDto,
    @ActiveUser() user: ActiveUserData,
  ): Promise<Service> {
    const dto = {
      ...createServiceDto,
      available: createServiceDto.available === 'true',
      cover,
    };
    return await this.servicesService.create(dto, user);
  }

  @Get()
  @Auth(AuthType.None)
  @ApiQuery({
    name: 'avilable',
    required: false,
    type: Boolean,
    description: 'Service status (available or unavailable)',
  })
  @ApiOperation({ summary: 'Get services', operationId: 'getServices' })
  @ApiOkResponse({
    type: [Service],
  })
  async getServices(
    @Query()
    queryParams: {
      available?: 'true' | 'false';
    },
  ): Promise<Service[]> {
    const available = this.parseStringBoolean(queryParams.available);
    return await this.servicesService.findAll({ available });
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

  @Patch('by-id/:id')
  @Roles(UserRole.SHOP)
  @UseInterceptors(FileInterceptor('cover'))
  @ApiFile({ description: 'Image to upload', required: true })
  @ApiOperation({ summary: 'Update service', operationId: 'updateServiceById' })
  @ApiBody({ type: UpdateServiceFormDataDto })
  @ApiOkResponse({ description: 'Service updated successfully', type: Service })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  @ApiNotFoundResponse({ description: 'Service not found' })
  @ApiBadRequestResponse({ description: 'Invalid request body' })
  async update(
    @Param('id') id: number,
    @Body() updateServiceDto: UpdateServiceFormDataDto,
    @UploadedFile() coverImage: Express.Multer.File,
  ): Promise<Service> {
    const { available, ...formData } = updateServiceDto;
    const dto: UpdateServiceDto = {
      ...formData,
      available: updateServiceDto.available === 'true',
      cover: coverImage,
    };
    if (available !== undefined) dto.available = available === 'true';

    return this.servicesService.UpdateService(id, dto);
  }

  @Delete('by-id/:id')
  @Roles(UserRole.SHOP)
  @ApiOperation({
    summary: 'Delete Service by ID',
    operationId: 'deleteServiceById',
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

  private parseStringBoolean(value?: string): boolean | undefined {
    if (value === undefined) return undefined;
    try {
      return JSON.parse(value);
    } catch (err) {
      throw new BadRequestException('Invalid query param');
    }
  }
}
