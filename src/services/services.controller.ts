import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { ServicesService } from './services.service';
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
import { ParseFilePipe } from '../common/pipes/parse-file-pipe/parse-file.pipe';
import { IdentityService } from '../iam/identity/identity.service';

@Controller('services')
@ApiTags('Services')
@Auth(AuthType.Cookie, AuthType.Bearer)
@ApiCookieAuth()
export class ServicesController {
  constructor(
    private readonly servicesService: ServicesService,
    private readonly identityService: IdentityService,
  ) {}

  @Post()
  @Roles(UserRole.SHOP)
  @UseInterceptors(FileInterceptor('cover'))
  @ApiFile({ description: 'Image to upload', required: false, name: 'cover' })
  @ApiOperation({ summary: 'Create a service', operationId: 'createService' })
  @ApiBody({ type: CreateServiceDto })
  @ApiCreatedResponse({ type: Service })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  @ApiBadRequestResponse({ description: 'Invalid request body' })
  async create(
    @UploadedFile(new ParseFilePipe({ fileIsRequired: false }))
    cover: Express.Multer.File,
    @Body() createServiceDto: CreateServiceDto,
    @ActiveUser() user: ActiveUserData,
  ): Promise<Service> {
    const dto = { ...createServiceDto, cover };
    const isAdmin = await this.identityService.isAdmin(user.sub);
    if (isAdmin) {
      return await this.servicesService.createServiceAsAdmin(dto);
    }
    return await this.servicesService.createServiceByUser(dto, user);
  }

  @Get()
  @Auth(AuthType.None)
  @ApiQuery({
    name: 'available',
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
  @ApiParam({ name: 'id', type: Number })
  @ApiOkResponse({ description: 'Service fetched successfully', type: Service })
  @ApiNotFoundResponse({ description: 'Service not found' })
  async getServiceById(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<Service> {
    return this.servicesService.findOneById(id);
  }

  @Patch('by-id/:id')
  @Roles(UserRole.SHOP, UserRole.ADMIN)
  @UseInterceptors(FileInterceptor('cover'))
  @ApiFile({ description: 'Image to upload', required: true })
  @ApiOperation({ summary: 'Update service', operationId: 'updateServiceById' })
  @ApiParam({ name: 'id', type: Number })
  @ApiBody({ type: UpdateServiceDto })
  @ApiOkResponse({ description: 'Service updated successfully', type: Service })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  @ApiNotFoundResponse({ description: 'Service not found' })
  @ApiBadRequestResponse({ description: 'Invalid request body' })
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateServiceDto: UpdateServiceDto,
    @UploadedFile(new ParseFilePipe({ fileIsRequired: false }))
    cover: Express.Multer.File,
    @ActiveUser() user: ActiveUserData,
  ): Promise<Service> {
    const isAdmin = await this.identityService.isAdmin(user.sub);
    const dto = { ...updateServiceDto, cover };
    if (isAdmin) {
      return this.servicesService.updateServiceById(id, dto);
    }
    return this.servicesService.updateServiceByIdAndOwner(id, dto, user);
  }

  @Delete('by-id/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @Roles(UserRole.SHOP, UserRole.ADMIN)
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
    const isAdmin = await this.identityService.isAdmin(user.sub);
    if (isAdmin) {
      return this.servicesService.removeServiceById(id);
    }
    await this.servicesService.removeServiceByIdAndOwner(id, user);
  }

  @Delete('cover/by-id/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @Roles(UserRole.SHOP, UserRole.ADMIN)
  @ApiOperation({
    summary: 'Delete Service Cover by ID',
    operationId: 'deleteServiceCoverById',
  })
  @ApiParam({ name: 'id', type: Number })
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiNoContentResponse({ description: 'Service Cover removed successfully' })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  @ApiNotFoundResponse({ description: 'Service Cover not found' })
  @ApiBadRequestResponse({ description: 'Invalid ID in request' })
  async removeServiceCoverById(
    @Param('id', ParseIntPipe) id: number,
    @ActiveUser() user: ActiveUserData,
  ): Promise<void> {
    const isAdmin = await this.identityService.isAdmin(user.sub);
    if (isAdmin) {
      return this.servicesService.removeCoverById(id);
    }
    await this.servicesService.removeServiceCoverByIdAndOwner(id, user);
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
