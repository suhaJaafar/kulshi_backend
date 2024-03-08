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
  Version,
} from "@nestjs/common";
import {
  ApiBody,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from "@nestjs/swagger";
import { OpeningHoursService } from "@app/services/opening-hours.service";
import {
  CreateOpeningHourDto,
  CreateOpeningHourV2Dto,
} from "@app/dto/create-opening-hour.dto";
import {
  UpdateOpeningHourDto,
  UpdateOpeningHourV2Dto,
} from "@app/dto/update-opening-hour.dto";
import {
  ActiveUser,
  ApiBadRequestGenericResponse,
  ApiConflictGenericResponse,
  ApiInternalServerErrorGenericResponse,
  ApiNoContentGenericResponse,
  ApiNotFoundGenericResponse,
  ApiUnauthorizedGenericResponse,
  Auth,
  Roles,
} from "@app/decorators";
import { AuthType, Tag, UserRole } from "@app/enums";
import { ParseIntGenericPipe } from "@app/pipes";
import { OpeningHourDto } from "@app/dto/opening-hour.dto";

@Controller("opening-hours")
@ApiTags(Tag.OpeningHours)
@ApiInternalServerErrorGenericResponse()
export class OpeningHoursController {
  constructor(private readonly openingHoursService: OpeningHoursService) {}

  @Post()
  @Roles(UserRole.Shop)
  @Auth(AuthType.Cookie, AuthType.Bearer)
  @ApiOperation({
    summary: "Create Opening Hour",
    operationId: "createOpeningHour",
  })
  @ApiBody({ type: CreateOpeningHourDto })
  @ApiCreatedResponse({ type: OpeningHourDto })
  @ApiUnauthorizedGenericResponse()
  @ApiBadRequestGenericResponse()
  @ApiConflictGenericResponse()
  create(
    @Body() dto: CreateOpeningHourDto,
    @ActiveUser() user: ActiveUserData,
  ): Promise<OpeningHourDto> {
    return this.openingHoursService.createAsShopOwner(dto, user);
  }

  @Post()
  @Version("2")
  @Roles(UserRole.Shop)
  @Auth(AuthType.Cookie, AuthType.Bearer)
  @ApiOperation({
    summary: "Create Opening Hour",
    operationId: "createOpeningHourV2",
    description:
      "💡 Opening hours are collected in **Baghdad time** and stored in **UTC timezone**.",
  })
  @ApiBody({ type: CreateOpeningHourV2Dto })
  @ApiCreatedResponse({ type: OpeningHourDto })
  @ApiUnauthorizedGenericResponse()
  @ApiBadRequestGenericResponse()
  @ApiConflictGenericResponse()
  createV2(
    @Body() dto: CreateOpeningHourV2Dto,
    @ActiveUser() user: ActiveUserData,
  ): Promise<OpeningHourDto> {
    return this.openingHoursService.createAsShopOwnerV2(dto, user);
  }

  @Get("by-shop/:shopId")
  @Auth(AuthType.None)
  @ApiOperation({
    summary: "Get Opening Hours by shop ID",
    operationId: "getOpeningHoursByShopId",
  })
  @ApiParam({
    name: "shopId",
    type: String,
    format: "uuid",
    example: "ebf4068a-09b3-45ff-ab1a-bdf1c8de0e07",
  })
  @ApiOkResponse({ type: [OpeningHourDto] })
  @ApiBadRequestGenericResponse()
  async getOpeningHoursByShopId(
    @Param("shopId") shopId: string,
  ): Promise<OpeningHourDto[]> {
    return this.openingHoursService.findAllByShopId(shopId);
  }

  @Get("by-id/:id")
  @Roles(UserRole.Shop)
  @Auth(AuthType.Cookie, AuthType.Bearer)
  @ApiOperation({
    summary: "Get Opening Hour by ID",
    operationId: "getOpeningHourById",
  })
  @ApiParam({ name: "id", type: "integer" })
  @ApiOkResponse({ type: OpeningHourDto })
  @ApiNotFoundGenericResponse()
  @ApiBadRequestGenericResponse()
  @ApiUnauthorizedGenericResponse()
  async getOpeningHourById(
    @Param("id") id: number,
    @ActiveUser() user: ActiveUserData,
  ): Promise<OpeningHourDto> {
    const openingHour = await this.openingHoursService.findOneAsShopOwner(
      id,
      user,
    );
    if (!openingHour) throw new NotFoundException();
    return openingHour;
  }

  @Get("own/shop")
  @Roles(UserRole.Shop)
  @Auth(AuthType.Cookie, AuthType.Bearer)
  @ApiOperation({
    summary: "Get Opening Hours of own shop",
    operationId: "getOpeningHoursOfOwnShop",
  })
  @ApiUnauthorizedGenericResponse()
  @ApiOkResponse({ type: [OpeningHourDto] })
  @ApiBadRequestGenericResponse()
  async getOpeningHoursOfOwnShop(
    @ActiveUser() user: ActiveUserData,
  ): Promise<OpeningHourDto[]> {
    return this.openingHoursService.findAllByUserShop(user);
  }

  @Patch("by-id/:id")
  @Roles(UserRole.Shop)
  @Auth(AuthType.Cookie, AuthType.Bearer)
  @ApiOperation({
    summary: "Update a Opening Hour by ID",
    operationId: "updateOpeningHourById",
  })
  @ApiParam({ name: "id", type: "integer" })
  @ApiBody({ type: UpdateOpeningHourDto })
  @ApiOkResponse({ type: OpeningHourDto })
  @ApiBadRequestGenericResponse()
  @ApiNotFoundGenericResponse()
  async update(
    @Param("id", ParseIntGenericPipe) id: number,
    @Body() updateOpeningHourDto: UpdateOpeningHourDto,
    @ActiveUser() user: ActiveUserData,
  ): Promise<OpeningHourDto> {
    return this.openingHoursService.updateOneAsShopOwner(
      id,
      updateOpeningHourDto,
      user,
    );
  }

  @Patch("by-id/:id")
  @Version("2")
  @Roles(UserRole.Shop)
  @Auth(AuthType.Cookie, AuthType.Bearer)
  @ApiOperation({
    summary: "Update a Opening Hour by ID",
    operationId: "updateOpeningHourByIdV2",
    description:
      "💡 Opening hours are collected in **Baghdad time** and stored in **UTC timezone**.",
  })
  @ApiParam({ name: "id", type: "integer" })
  @ApiBody({ type: UpdateOpeningHourV2Dto })
  @ApiOkResponse({ type: OpeningHourDto })
  @ApiBadRequestGenericResponse()
  @ApiNotFoundGenericResponse()
  async updateV2(
    @Param("id", ParseIntGenericPipe) id: number,
    @Body() dto: UpdateOpeningHourV2Dto,
    @ActiveUser() user: ActiveUserData,
  ): Promise<OpeningHourDto> {
    return this.openingHoursService.updateOneAsShopOwnerV2(id, dto, user);
  }

  @Delete("by-id/:id")
  @HttpCode(HttpStatus.NO_CONTENT)
  @Roles(UserRole.Shop)
  @Auth(AuthType.Cookie, AuthType.Bearer)
  @ApiOperation({
    summary: "Remove Opening Hour by ID",
    operationId: "removeOpeningHour",
  })
  @ApiParam({ name: "id", type: "integer" })
  @ApiNoContentGenericResponse()
  @ApiUnauthorizedGenericResponse()
  @ApiNotFoundGenericResponse()
  @ApiBadRequestGenericResponse()
  async removeOpeningHour(
    @Param("id", ParseIntGenericPipe) id: number,
    @ActiveUser() user: ActiveUserData,
  ): Promise<void> {
    await this.openingHoursService.removeOneAsShopOwner(id, user);
    return;
  }
}
