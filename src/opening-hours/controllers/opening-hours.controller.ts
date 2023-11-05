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
import { CreateOpeningHourDto } from "@app/dto/create-opening-hour.dto";
import { UpdateOpeningHourDto } from "@app/dto/update-opening-hour.dto";
import {
  ActiveUser,
  ApiBadRequestGenericResponse,
  ApiInternalServerErrorGenericResponse,
  ApiNoContentGenericResponse,
  ApiNotFoundGenericResponse,
  ApiUnauthorizedGenericResponse,
  Auth,
  Roles,
} from "@app/decorators";
import { AuthType, Tag, UserRole } from "@app/enums";
import { OpeningHour } from "@app/entities/opening-hour.entity";
import { ParseIntGenericPipe } from "@app/pipes";

@Controller("opening-hours")
@ApiTags(Tag.OpeningHours)
@ApiInternalServerErrorGenericResponse()
export class OpeningHoursController {
  constructor(private readonly openingHoursService: OpeningHoursService) {}

  @Post()
  @Roles(UserRole.SHOP)
  @Auth(AuthType.Cookie, AuthType.Bearer)
  @ApiOperation({
    summary: "Create Opening Hour",
    operationId: "createOpeningHour",
  })
  @ApiBody({ type: CreateOpeningHourDto })
  @ApiCreatedResponse({ type: OpeningHour })
  @ApiUnauthorizedGenericResponse()
  @ApiBadRequestGenericResponse()
  create(
    @Body() dto: CreateOpeningHourDto,
    @ActiveUser() user: ActiveUserData,
  ): Promise<OpeningHour> {
    return this.openingHoursService.createAsShopOwner(dto, user);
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
  @ApiOkResponse({ type: [OpeningHour] })
  @ApiBadRequestGenericResponse()
  async getOpeningHoursByShopId(
    @Param("shopId") shopId: string,
  ): Promise<OpeningHour[]> {
    return this.openingHoursService.findAllByShopId(shopId);
  }

  @Get("by-id/:id")
  @Roles(UserRole.SHOP)
  @Auth(AuthType.Cookie, AuthType.Bearer)
  @ApiUnauthorizedGenericResponse({ description: "Unauthorized" })
  @ApiOperation({
    summary: "Get Opening Hour by ID",
    operationId: "getOpeningHourById",
  })
  @ApiParam({ name: "id", type: Number })
  @ApiNotFoundGenericResponse()
  @ApiBadRequestGenericResponse()
  async getOpeningHourById(
    @Param("id") id: number,
    @ActiveUser() user: ActiveUserData,
  ): Promise<OpeningHour> {
    const openingHour = await this.openingHoursService.findOneAsShopOwner(
      id,
      user,
    );
    if (!openingHour) throw new NotFoundException();
    return openingHour;
  }

  @Patch("by-id/:id")
  @Roles(UserRole.SHOP)
  @Auth(AuthType.Cookie, AuthType.Bearer)
  @ApiOperation({
    summary: "Update a Opening Hour by ID",
    operationId: "updateOpeningHourById",
  })
  @ApiParam({ name: "id", type: Number })
  @ApiOkResponse({ type: OpeningHour })
  @ApiNotFoundGenericResponse()
  async update(
    @Param("id", ParseIntGenericPipe) id: number,
    @Body() updateOpeningHourDto: UpdateOpeningHourDto,
    @ActiveUser() user: ActiveUserData,
  ): Promise<OpeningHour> {
    return this.openingHoursService.updateOneAsShopOwner(
      id,
      updateOpeningHourDto,
      user,
    );
  }

  @Delete("by-id/:id")
  @HttpCode(HttpStatus.NO_CONTENT)
  @Roles(UserRole.SHOP)
  @Auth(AuthType.Cookie, AuthType.Bearer)
  @ApiOperation({
    summary: "Remove Opening Hour by ID",
    operationId: "removeOpeningHour",
  })
  @ApiParam({ name: "id", type: Number })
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
