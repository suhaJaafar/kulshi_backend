import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Patch,
} from "@nestjs/common";
import {
  ApiBody,
  ApiForbiddenResponse,
  ApiNotAcceptableResponse,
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
import { GeolocationDto } from "@app/dto/geolocation.dto";
import { UpdateGeolocationDto } from "@app/dto/update-geolocation.dto";

@Controller("geolocation")
@ApiTags(Tag.Geolocation)
@Auth(AuthType.Cookie, AuthType.Bearer)
@ApiUnauthorizedGenericResponse()
@ApiInternalServerErrorGenericResponse()
export class GeolocationController {
  constructor(private readonly geolocationService: GeolocationService) {}

  @Get("own/shop")
  @Roles(UserRole.Shop)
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

  @Patch("shop")
  @HttpCode(HttpStatus.OK)
  @Roles(UserRole.Shop)
  @ApiOperation({
    summary: "Update shop Geolocation",
    operationId: "updateShopLocation",
  })
  @ApiBody({ type: UpdateGeolocationDto })
  @ApiOkResponse({ type: GeolocationDto })
  @ApiBadRequestGenericResponse()
  @ApiForbiddenResponse()
  async updateShopLocation(
    @Body() dto: UpdateGeolocationDto,
    @ActiveUser() activeUser: ActiveUserData,
  ): Promise<GeolocationDto> {
    return this.geolocationService.updateShopLocation(activeUser, dto);
  }

  @Patch("user")
  @HttpCode(HttpStatus.OK)
  @Roles(UserRole.User)
  @ApiOperation({
    summary: "Update user Geolocation",
    operationId: "updateUserLocation",
  })
  @ApiBody({ type: UpdateGeolocationDto })
  @ApiOkResponse({ type: GeolocationDto })
  @ApiBadRequestGenericResponse()
  @ApiForbiddenResponse()
  async updateUserLocation(
    @Body() dto: UpdateGeolocationDto,
    @ActiveUser() activeUser: ActiveUserData,
  ): Promise<GeolocationDto> {
    return this.geolocationService.updateUserLocation(activeUser, dto);
  }

  @Delete("shop")
  @HttpCode(HttpStatus.NO_CONTENT)
  @Roles(UserRole.Shop)
  @ApiOperation({
    summary: "Delete shop Geolocation of current user",
    operationId: "deleteShopGeolocation",
  })
  @ApiNotAcceptableResponse()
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
  @Roles(UserRole.User)
  @ApiOperation({
    summary: "Delete user Geolocation of current user",
    operationId: "deleteUserGeolocation",
  })
  @ApiNoContentGenericResponse()
  @ApiNotAcceptableResponse()
  @ApiBadRequestGenericResponse()
  async deleteUserGeolocation(
    @ActiveUser() activeUser: ActiveUserData,
  ): Promise<void> {
    await this.geolocationService.deleteUserGeolocation(activeUser);
    return;
  }
}
