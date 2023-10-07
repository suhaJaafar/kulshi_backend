import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  NotFoundException,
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
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { AuthType } from '../iam/enums';
import { Auth } from '../iam/decorators/auth.decorator';
import { Service } from './entities/service.entity';
import { ApiFile } from '../common/decorators/api-file.decorator';
import { UserRole } from '../users/enums';
import { Roles } from '../iam/authorization/decorators/roles/roles.decorator';
import { ActiveUserData } from '../iam/interfaces/active-user-data.interface';
import { ActiveUser } from '../iam/decorators/active-user.decorator';
import {
  FindManyServicesDto,
  FindServicesQueryDto,
} from './dto/find-services-query.dto';
import { FileValidatorInterceptor } from '../common/interceptors/file-validator/file-validator.interceptor';
import { PopularityService } from 'src/popularity/popularity.service';

@Controller('services')
@ApiTags('Services')
export class ServicesController {
  constructor(
    private readonly servicesService: ServicesService,
    private readonly popularityService: PopularityService,
  ) {}

  @Post()
  @Roles(UserRole.SHOP)
  @Auth(AuthType.Cookie, AuthType.Bearer)
  @UseInterceptors(
    FileInterceptor('file'),
    new FileValidatorInterceptor().configure({ required: false }),
  )
  @ApiFile({ description: 'Image to upload', required: false })
  @ApiBody({ type: CreateServiceDto })
  @ApiCookieAuth()
  @ApiOperation({ summary: 'Create a service', operationId: 'createService' })
  @ApiCreatedResponse({ type: Service })
  @ApiUnauthorizedResponse()
  @ApiBadRequestResponse()
  async create(
    @UploadedFile() file: Express.Multer.File,
    @Body() { file: _, ...dto }: CreateServiceDto,
    @ActiveUser() user: ActiveUserData,
  ): Promise<Service> {
    return await this.servicesService.createAsShopOwner({ ...dto, file }, user);
  }

  @Get()
  @Auth(AuthType.None)
  @ApiOperation({ summary: 'Get services', operationId: 'getServices' })
  @ApiOkResponse({
    type: FindManyServicesDto,
  })
  async getServices(
    @Query() params: FindServicesQueryDto,
  ): Promise<FindManyResponse<Service>> {
    return await this.servicesService.findAll(params);
  }

  @Get('by-id/:id')
  @Auth(AuthType.None)
  @ApiOperation({
    summary: 'Get a service by ID',
    operationId: 'getServiceById',
  })
  @ApiParam({ name: 'id', type: Number })
  @ApiOkResponse({ type: Service })
  @ApiNotFoundResponse()
  async getServiceById(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<Service> {
    const service = await this.servicesService.findOneById(id);
    if (!service) throw new NotFoundException();
    if (service) {
      await this.popularityService.increaseTotalViews(service, {
        viewsTotal: 1,
        viewsWeekly: 1,
      });
    }
    return service;
  }

  @Patch('by-id/:id')
  @Roles(UserRole.SHOP)
  @Auth(AuthType.Cookie, AuthType.Bearer)
  @ApiCookieAuth()
  @UseInterceptors(
    FileInterceptor('file'),
    new FileValidatorInterceptor().configure({ required: false }),
  )
  @ApiFile({ description: 'Image to upload', required: true })
  @ApiBody({ type: UpdateServiceDto })
  @ApiOperation({
    summary: 'Update service',
    operationId: 'updateServiceById',
  })
  @ApiParam({ name: 'id', type: Number })
  @ApiOkResponse({ type: Service })
  @ApiUnauthorizedResponse()
  @ApiNotFoundResponse()
  @ApiBadRequestResponse()
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() { file: _, ...dto }: UpdateServiceDto,
    @UploadedFile() file: Express.Multer.File,
    @ActiveUser() user: ActiveUserData,
  ): Promise<Service> {
    return this.servicesService.updateAsShopOwner(id, { ...dto, file }, user);
  }

  @Delete('by-id/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @Roles(UserRole.SHOP)
  @Auth(AuthType.Cookie, AuthType.Bearer)
  @ApiCookieAuth()
  @ApiOperation({
    summary: 'Delete Service by ID',
    operationId: 'deleteServiceById',
  })
  @ApiParam({ name: 'id', type: Number })
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiNoContentResponse()
  @ApiUnauthorizedResponse()
  @ApiNotFoundResponse()
  @ApiBadRequestResponse()
  async removeServiceById(
    @Param('id', ParseIntPipe) id: number,
    @ActiveUser() user: ActiveUserData,
  ): Promise<void> {
    await this.servicesService.removeAsShopOwner(id, user);
    return;
  }

  @Delete('cover/by-id/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @Roles(UserRole.SHOP)
  @Auth(AuthType.Cookie, AuthType.Bearer)
  @ApiCookieAuth()
  @ApiOperation({
    summary: 'Delete Service Cover by ID',
    operationId: 'deleteServiceCoverById',
  })
  @ApiParam({ name: 'id', type: Number })
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiNoContentResponse()
  @ApiUnauthorizedResponse()
  @ApiNotFoundResponse()
  @ApiBadRequestResponse()
  async removeServiceCoverById(
    @Param('id', ParseIntPipe) id: number,
    @ActiveUser() user: ActiveUserData,
  ): Promise<void> {
    await this.servicesService.removeCoverAsShopOwner(id, user);
    return;
  }
}
