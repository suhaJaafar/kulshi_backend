import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  NotFoundException,
  Param,
  ParseBoolPipe,
  Patch,
  Post,
  Query,
  UploadedFile,
  UseInterceptors,
} from "@nestjs/common";
import {
  ApiBody,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiQuery,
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
import {
  FindManyServicesDto,
  FindServicesQueryDto,
} from "@app/dto/find-services-query.dto";
import { ParseFileGenericPipe, ParseIntGenericPipe } from "@app/pipes";
import { ViewsService } from "@app/services/views.service";
import { ServiceDto } from "@app/dto/service.dto";
import { FileInterceptor } from "@nestjs/platform-express";
import { UploadImageDto } from "@app/dto/upload-image.dto";

@Controller("services")
@ApiTags(Tag.Services)
@ApiInternalServerErrorGenericResponse()
export class ServicesController {
  constructor(
    private readonly servicesService: ServicesService,
    private readonly viewsService: ViewsService,
  ) {}

  @Post()
  @Roles(UserRole.Shop)
  @Auth(AuthType.Cookie, AuthType.Bearer)
  @ApiBody({ type: CreateServiceDto })
  @ApiOperation({ summary: "Create a service", operationId: "createService" })
  @ApiCreatedResponse({ type: ServiceDto })
  @ApiUnauthorizedGenericResponse()
  @ApiBadRequestGenericResponse()
  create(
    @Body() dto: CreateServiceDto,
    @ActiveUser() user: ActiveUserData,
  ): Promise<ServiceDto> {
    return this.servicesService.createAsShopOwner(dto, user);
  }

  @Get()
  @Auth(AuthType.None)
  @ApiOperation({ summary: "Get services", operationId: "getServices" })
  @ApiOkResponse({ type: FindManyServicesDto })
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
  @ApiParam({ name: "id", type: "integer" })
  @ApiOkResponse({ type: ServiceDto })
  @ApiNotFoundGenericResponse()
  async getServiceById(
    @Param("id", ParseIntGenericPipe) id: number,
  ): Promise<ServiceDto> {
    const service = await this.servicesService.findOneById(id);
    if (!service) throw new NotFoundException();
    await this.viewsService.recordViewOf([service], "service");
    return service;
  }

  @Get("owned")
  @Auth(AuthType.Cookie, AuthType.Bearer)
  @Roles(UserRole.Shop)
  @ApiOperation({
    summary: "Get own shop services",
    operationId: "getOwnShopServices",
  })
  @ApiQuery({ name: "withInactive", type: Boolean, required: false })
  @ApiOkResponse({ type: ServiceDto, isArray: true })
  @ApiUnauthorizedGenericResponse()
  getOwnShopServices(
    @ActiveUser() user: ActiveUserData,
    @Query("withInactive", new ParseBoolPipe({ optional: true }))
    withInactive = true,
  ): Promise<ServiceDto[]> {
    return this.servicesService.findOwnShopServices(user, withInactive);
  }

  @Patch("by-id/:id")
  @Roles(UserRole.Shop)
  @Auth(AuthType.Cookie, AuthType.Bearer)
  @ApiBody({ type: UpdateServiceDto })
  @ApiOperation({
    summary: "Update service",
    operationId: "updateServiceById",
  })
  @ApiParam({ name: "id", type: "integer" })
  @ApiOkResponse({ type: ServiceDto })
  @ApiUnauthorizedGenericResponse()
  @ApiNotFoundGenericResponse()
  @ApiBadRequestGenericResponse()
  async update(
    @Param("id", ParseIntGenericPipe) id: number,
    @Body() dto: UpdateServiceDto,
    @ActiveUser() user: ActiveUserData,
  ): Promise<ServiceDto> {
    return this.servicesService.updateAsShopOwner(id, dto, user);
  }

  @Post("by-id/:id/image")
  @Roles(UserRole.Shop)
  @Auth(AuthType.Cookie, AuthType.Bearer)
  @UseInterceptors(FileInterceptor("file"))
  @ApiFile({ description: "The profile image", required: true })
  @ApiParam({ name: "id", type: "integer" })
  @ApiBody({ type: UploadImageDto })
  @ApiOperation({
    summary: "Update service cover by ID",
    operationId: "updateServiceCoverById",
  })
  @ApiCreatedResponse({ type: ServiceDto })
  @ApiBadRequestGenericResponse()
  @ApiUnauthorizedGenericResponse()
  async updateServiceImage(
    @Param("id", ParseIntGenericPipe) id: number,
    @UploadedFile(ParseFileGenericPipe) file: Express.Multer.File,
    @ActiveUser() activeUser: ActiveUserData,
  ): Promise<ServiceDto> {
    return this.servicesService.updateServiceImage(id, file, activeUser);
  }

  @Delete("by-id/:id")
  @HttpCode(HttpStatus.NO_CONTENT)
  @Roles(UserRole.Shop)
  @Auth(AuthType.Cookie, AuthType.Bearer)
  @ApiOperation({
    summary: "Delete Service by ID",
    operationId: "deleteServiceById",
  })
  @ApiParam({ name: "id", type: "integer" })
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
  @Roles(UserRole.Shop)
  @Auth(AuthType.Cookie, AuthType.Bearer)
  @ApiOperation({
    summary: "Delete Service Cover by ID",
    operationId: "deleteServiceCoverById",
  })
  @ApiParam({ name: "id", type: "integer" })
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
