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
  HttpCode,
  HttpStatus,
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
export class ServicesController {
  constructor(private readonly servicesService: ServicesService) {}

  @Post()
  @Auth(AuthType.Cookie, AuthType.Bearer)
  @Roles(UserRole.SHOP)
  @ApiCookieAuth()
  @UseInterceptors(
    FileInterceptor('cover'),
    new FileValidatorInterceptor().configure({ required: false }),
  )
  @ApiFile({ description: 'Image to upload', required: false })
  @ApiOperation({ summary: 'Create a service', operationId: 'createService' })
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
  async getServiceById(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<Service> {
    return this.servicesService.findOneById(id);
  }

  @Patch('by-id/:id')
  @Auth(AuthType.Cookie, AuthType.Bearer)
  @Roles(UserRole.SHOP)
  @ApiCookieAuth()
  @UseInterceptors(
    FileInterceptor('cover'),
    new FileValidatorInterceptor().configure({ required: false }),
  )
  @ApiFile({ description: 'Image to upload', required: true })
  @ApiOperation({ summary: 'Update service', operationId: 'updateServiceById' })
  @ApiBody({ type: UpdateServiceFormDataDto })
  @ApiOkResponse({ description: 'Service updated successfully', type: Service })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  @ApiNotFoundResponse({ description: 'Service not found' })
  @ApiBadRequestResponse({ description: 'Invalid request body' })
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateServiceDto: UpdateServiceFormDataDto,
    @UploadedFile() coverImage: Express.Multer.File,
    @ActiveUser() user: ActiveUserData,
  ): Promise<Service> {
    const { available, ...formData } = updateServiceDto;
    const dto: UpdateServiceDto = {
      ...formData,
      available: available === 'true',
      cover: coverImage,
    };
    const { sub: userId } = user;
    return this.servicesService.UpdateService(id, userId, dto);
  }

  @Delete('by-id/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @Auth(AuthType.Cookie, AuthType.Bearer)
  @Roles(UserRole.SHOP)
  @ApiCookieAuth()
  @ApiOperation({
    summary: 'Delete Service by ID',
    operationId: 'deleteServiceById',
  })
  @ApiParam({ name: 'id', type: Number })
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiNoContentResponse({ description: 'Service removed successfully' })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  @ApiNotFoundResponse({ description: 'Service not found' })
  @ApiBadRequestResponse({ description: 'Invalid ID in request' })
  async removeServiceById(
    @Param('id', ParseIntPipe) id: number,
    @ActiveUser() user: ActiveUserData,
  ): Promise<void> {
    const { sub: userId } = user;
    await this.servicesService.removeById(id, userId);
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
