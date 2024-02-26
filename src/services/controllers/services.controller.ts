import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  NotFoundException,
  Param,
  Patch,
  Post,
  Query,
  UploadedFile,
  UseInterceptors,
} from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import {
  ApiBody,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from "@nestjs/swagger";
import { ServicesService } from "@app/services/services.service";
import { CreateServiceDto } from "@app/dto/create-service.dto";
import { UpdateServiceDto } from "@app/dto/update-service.dto";
import { AuthType, Tag, UserRole } from "@app/enums";
import {
  ActiveUser,
  ApiBadRequestGenericResponse,
  ApiFile,
  ApiInternalServerErrorGenericResponse,
  ApiNoContentGenericResponse,
  ApiNotFoundGenericResponse,
  ApiUnauthorizedGenericResponse,
  Auth,
  Roles,
} from "@app/decorators";
import { Service } from "@app/entities/service.entity";
import {
  FindManyServicesDto,
  FindServicesQueryDto,
} from "@app/dto/find-services-query.dto";
import { FileValidatorInterceptor } from "@app/interceptors";
import { ParseIntGenericPipe } from "@app/pipes";
import { ViewsService } from "@app/services/views.service";
import { ServiceDto } from "@app/dto/service.dto";

@Controller("services")
@ApiTags(Tag.Services)
@ApiInternalServerErrorGenericResponse()
export class ServicesController {
  constructor(
    private readonly servicesService: ServicesService,
    private readonly viewsService: ViewsService,
  ) {}

  @Post()
  @Roles(UserRole.SHOP)
  @Auth(AuthType.Cookie, AuthType.Bearer)
  @UseInterceptors(
    FileInterceptor("file"),
    new FileValidatorInterceptor().configure({ required: false }),
  )
  @ApiFile({ description: "Image to upload", required: false })
  @ApiBody({ type: CreateServiceDto })
  @ApiOperation({ summary: "Create a service", operationId: "createService" })
  @ApiCreatedResponse({ type: ServiceDto })
  @ApiUnauthorizedGenericResponse()
  @ApiBadRequestGenericResponse()
  create(
    @UploadedFile() file: Express.Multer.File,
    @Body() { file: _, ...dto }: CreateServiceDto,
    @ActiveUser() user: ActiveUserData,
  ): Promise<ServiceDto> {
    return this.servicesService.createAsShopOwner({ ...dto, file }, user);
  }

  @Get()
  @Auth(AuthType.None)
  @ApiOperation({ summary: "Get services", operationId: "getServices" })
  @ApiOkResponse({
    type: FindManyServicesDto,
  })
  async getServices(
    @Query() params: FindServicesQueryDto,
  ): Promise<FindManyResponse<ServiceDto>> {
    return await this.servicesService.findAll(params);
  }

  @Get("by-id/:id")
  @Auth(AuthType.None)
  @ApiOperation({
    summary: "Get a service by ID",
    operationId: "getServiceById",
  })
  @ApiParam({ name: "id", type: Number })
  @ApiOkResponse({ type: ServiceDto })
  @ApiNotFoundGenericResponse()
  async getServiceById(
    @Param("id", ParseIntGenericPipe) id: number,
  ): Promise<ServiceDto> {
    const service = await this.servicesService.findOneById(id);
    if (!service) throw new NotFoundException();
    await this.viewsService.recordViewOf([service as Service]);
    return service;
  }

  @Get("owned")
  @Auth(AuthType.Cookie, AuthType.Bearer)
  @Roles(UserRole.SHOP)
  @ApiOperation({
    summary: "Get own shop services",
    operationId: "getOwnShopServices",
  })
  @ApiOkResponse({ type: ServiceDto, isArray: true })
  @ApiUnauthorizedGenericResponse()
  getOwnShopServices(
    @ActiveUser() user: ActiveUserData,
  ): Promise<ServiceDto[]> {
    return this.servicesService.findOwnShopServices(user);
  }

  @Patch("by-id/:id")
  @Roles(UserRole.SHOP)
  @Auth(AuthType.Cookie, AuthType.Bearer)
  @UseInterceptors(
    FileInterceptor("file"),
    new FileValidatorInterceptor().configure({ required: false }),
  )
  @ApiFile({ description: "Image to upload", required: true })
  @ApiBody({ type: UpdateServiceDto })
  @ApiOperation({
    summary: "Update service",
    operationId: "updateServiceById",
  })
  @ApiParam({ name: "id", type: Number })
  @ApiOkResponse({ type: ServiceDto })
  @ApiUnauthorizedGenericResponse()
  @ApiNotFoundGenericResponse()
  @ApiBadRequestGenericResponse()
  async update(
    @Param("id", ParseIntGenericPipe) id: number,
    @Body() { file: _, ...dto }: UpdateServiceDto,
    @UploadedFile() file: Express.Multer.File,
    @ActiveUser() user: ActiveUserData,
  ): Promise<ServiceDto> {
    return this.servicesService.updateAsShopOwner(id, { ...dto, file }, user);
  }

  @Delete("by-id/:id")
  @HttpCode(HttpStatus.NO_CONTENT)
  @Roles(UserRole.SHOP)
  @Auth(AuthType.Cookie, AuthType.Bearer)
  @ApiOperation({
    summary: "Delete Service by ID",
    operationId: "deleteServiceById",
  })
  @ApiParam({ name: "id", type: Number })
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiNoContentGenericResponse()
  @ApiUnauthorizedGenericResponse()
  @ApiNotFoundGenericResponse()
  @ApiBadRequestGenericResponse()
  async removeServiceById(
    @Param("id", ParseIntGenericPipe) id: number,
    @ActiveUser() user: ActiveUserData,
  ): Promise<void> {
    await this.servicesService.removeAsShopOwner(id, user);
    return;
  }

  @Delete("cover/by-id/:id")
  @HttpCode(HttpStatus.NO_CONTENT)
  @Roles(UserRole.SHOP)
  @Auth(AuthType.Cookie, AuthType.Bearer)
  @ApiOperation({
    summary: "Delete Service Cover by ID",
    operationId: "deleteServiceCoverById",
  })
  @ApiParam({ name: "id", type: Number })
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiNoContentGenericResponse()
  @ApiUnauthorizedGenericResponse()
  @ApiNotFoundGenericResponse()
  @ApiBadRequestGenericResponse()
  async removeServiceCoverById(
    @Param("id", ParseIntGenericPipe) id: number,
    @ActiveUser() user: ActiveUserData,
  ): Promise<void> {
    await this.servicesService.removeCoverAsShopOwner(id, user);
    return;
  }
}
