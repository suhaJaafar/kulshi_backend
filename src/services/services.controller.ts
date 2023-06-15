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
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { AuthType } from 'src/iam/enums';
import { Auth } from 'src/iam/decorators/auth.decorator';
import { Service } from './entities/service.entity';
import { ApiFile } from 'src/common/decorators/api-file.decorator';
import { UserRole } from 'src/users/enums';
import { Roles } from 'src/iam/authorization/decorators/roles/roles.decorator';
import { ServiceStatus } from './enums';

@Controller('services')
@ApiTags('Services')
@Auth(AuthType.Cookie, AuthType.Bearer)
@Roles(UserRole.ADMIN, UserRole.SHOP)
@ApiCookieAuth()
@ApiUnauthorizedResponse({ description: 'Unauthorized' })
export class ServicesController {
  constructor(private readonly servicesService: ServicesService) {}

  @Post()
  @Roles(UserRole.ADMIN, UserRole.SHOP)
  @UseInterceptors(FileInterceptor('cover'))
  @ApiFile({ description: 'Image to upload', required: true })
  @ApiOperation({ summary: 'Create services', operationId: 'createServices' })
  @ApiBody({ type: CreateServiceDto })
  @ApiCreatedResponse({ type: Service })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  @ApiBadRequestResponse({ description: 'Invalid request body' })
  create(
    @Body() createServiceDto: CreateServiceDto,
    @UploadedFile() coverImage: Express.Multer.File,
  ) {
    return this.servicesService.create(createServiceDto, coverImage);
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

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.servicesService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateServiceDto: UpdateServiceDto) {
    return this.servicesService.update(+id, updateServiceDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.servicesService.remove(+id);
  }
}
