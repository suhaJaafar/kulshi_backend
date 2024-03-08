import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Patch,
  Post,
} from "@nestjs/common";
import {
  ApiBody,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from "@nestjs/swagger";
import { GeolocationService } from "@app/services/geolocation.service";
import { AuthType, Tag, UserRole } from "@app/enums";
import {
  ActiveUser,
  ApiBadRequestGenericResponse,
  ApiInternalServerErrorGenericResponse,
  ApiNoContentGenericResponse,
  ApiUnauthorizedGenericResponse,
  Auth,
  Roles,
} from "@app/decorators";
import { CreateGeolocationDto } from "@app/dto/create-geolocation.dto";
import { UpdateGeolocationDto } from "@app/dto/update-geolocation.dto";
import { GeolocationDto } from "@app/dto/geolocation.dto";

@Controller("geolocation")
@ApiTags(Tag.Geolocation)
@Auth(AuthType.Cookie, AuthType.Bearer)
@ApiUnauthorizedGenericResponse()
@ApiInternalServerErrorGenericResponse()
export class GeolocationController {
  constructor(private readonly geolocationService: GeolocationService) {}

  @Get("own/shop")
  @Roles(UserRole.SHOP)
  @ApiOperation({
    summary: "Get shop Geolocation of current user",
    operationId: "getOwnShopLocation",
  })
  @ApiOkResponse({ type: GeolocationDto })
  @ApiBadRequestGenericResponse()
  async getOwnShopLocation(
    @ActiveUser() activeUser: ActiveUserData,
  ): Promise<GeolocationDto> {
    return this.geolocationService.getOwnShopLocation(activeUser);
  }

  @Post("shop")
  @Roles(UserRole.SHOP)
  @ApiOperation({
    summary: "Create shop Geolocation",
    operationId: "createShopLocation",
  })
  @ApiBody({ type: CreateGeolocationDto })
  @ApiCreatedResponse({ type: GeolocationDto })
  @ApiBadRequestGenericResponse()
  async createShopLocation(
    @Body() dto: CreateGeolocationDto,
    @ActiveUser() activeUser: ActiveUserData,
  ): Promise<GeolocationDto> {
    return this.geolocationService.createShopLocation(activeUser, dto);
  }

  @Patch("shop")
  @Roles(UserRole.SHOP)
  @ApiOperation({
    summary: "Update shop Geolocation",
    operationId: "updateShopLocation",
  })
  @ApiBody({ type: UpdateGeolocationDto })
  @ApiOkResponse({ type: GeolocationDto })
  @ApiBadRequestGenericResponse()
  async updateShopLocation(
    @Body() dto: UpdateGeolocationDto,
    @ActiveUser() activeUser: ActiveUserData,
  ): Promise<GeolocationDto> {
    return this.geolocationService.updateShopLocation(activeUser, dto);
  }

  @Post("user")
  @Roles(UserRole.USER)
  @ApiOperation({
    summary: "Create user Geolocation",
    operationId: "createUserLocation",
  })
  @ApiBody({ type: CreateGeolocationDto })
  @ApiCreatedResponse({ type: GeolocationDto })
  @ApiBadRequestGenericResponse()
  async createUserLocation(
    @Body() dto: CreateGeolocationDto,
    @ActiveUser() activeUser: ActiveUserData,
  ): Promise<GeolocationDto> {
    return this.geolocationService.createUserLocation(activeUser, dto);
  }

  @Patch("user")
  @HttpCode(HttpStatus.OK)
  @Roles(UserRole.USER)
  @ApiOperation({
    summary: "Update user Geolocation",
    operationId: "updateUserLocation",
  })
  @ApiBody({ type: UpdateGeolocationDto })
  @ApiOkResponse({ type: GeolocationDto })
  @ApiBadRequestGenericResponse()
  async updateUserLocation(
    @Body() dto: UpdateGeolocationDto,
    @ActiveUser() activeUser: ActiveUserData,
  ): Promise<GeolocationDto> {
    return this.geolocationService.updateUserLocation(activeUser, dto);
  }

  @Delete("shop")
  @HttpCode(HttpStatus.NO_CONTENT)
  @Roles(UserRole.SHOP)
  @ApiOperation({
    summary: "Delete shop Geolocation of current user",
    operationId: "deleteShopGeolocation",
  })
  @ApiNoContentGenericResponse()
  @ApiBadRequestGenericResponse()
  async deleteShopGeolocation(
    @ActiveUser() activeUser: ActiveUserData,
  ): Promise<void> {
    await this.geolocationService.deleteShopGeolocation(activeUser);
    return;
  }

  @Delete("user")
  @HttpCode(HttpStatus.NO_CONTENT)
  @Roles(UserRole.USER)
  @ApiOperation({
    summary: "Delete user Geolocation of current user",
    operationId: "deleteUserGeolocation",
  })
  @ApiNoContentGenericResponse()
  @ApiBadRequestGenericResponse()
  async deleteUserGeolocation(
    @ActiveUser() activeUser: ActiveUserData,
  ): Promise<void> {
    await this.geolocationService.deleteUserGeolocation(activeUser);
    return;
  }
}
