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
} from "@nestjs/common";
import {
  ApiBody,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from "@nestjs/swagger";
import { UnitsService } from "@app/services/units.service";
import { CreateUnitDto } from "@app/dto/create-unit.dto";
import { UpdateUnitDto } from "@app/dto/update-unit.dto";
import { KulUnit } from "@app/entities/unit.entity";
import { AuthType, Tag, UserRole } from "@app/enums";
import {
  ApiBadRequestGenericResponse,
  ApiInternalServerErrorGenericResponse,
  ApiNoContentGenericResponse,
  ApiNotFoundGenericResponse,
  ApiUnauthorizedGenericResponse,
  Auth,
  Roles,
} from "@app/decorators";
import {
  FindManyUnitsDto,
  FindUnitsQueryDto,
} from "@app/dto/find-units-query.dto";
import { ParseIntGenericPipe } from "@app/pipes";

@Controller("units")
@ApiTags(Tag.Units)
@Auth(AuthType.Cookie, AuthType.Bearer)
@ApiInternalServerErrorGenericResponse()
export class UnitsController {
  constructor(private readonly unitsService: UnitsService) {}

  @Post()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: "Create units", operationId: "createUnit" })
  @ApiBody({ type: CreateUnitDto })
  @ApiCreatedResponse({ type: KulUnit })
  @ApiBadRequestGenericResponse()
  @ApiUnauthorizedGenericResponse()
  create(@Body() createUnitDto: CreateUnitDto) {
    return this.unitsService.create(createUnitDto);
  }

  @Get()
  @Roles(UserRole.ADMIN, UserRole.SHOP)
  @ApiOperation({ summary: "Get units", operationId: "getUnits" })
  @ApiOkResponse({ type: FindManyUnitsDto })
  @ApiUnauthorizedGenericResponse()
  async findAll(
    @Query() params?: FindUnitsQueryDto,
  ): Promise<FindManyResponse<KulUnit>> {
    return this.unitsService.findAll(params);
  }

  @Get("by-id/:id")
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: "Get a unit by ID", operationId: "getUnitById" })
  @ApiParam({ name: "id", type: Number })
  @ApiOkResponse({ type: KulUnit })
  @ApiNotFoundGenericResponse()
  @ApiUnauthorizedGenericResponse()
  async findOneById(
    @Param("id", ParseIntGenericPipe) id: number,
  ): Promise<KulUnit> {
    const unit = await this.unitsService.findOneById(id);
    if (!unit) throw new NotFoundException();
    return unit;
  }

  @Patch("by-id/:id")
  @Roles(UserRole.ADMIN)
  @ApiOperation({
    summary: "Update Unit by ID",
    operationId: "updateUnit",
  })
  @ApiParam({ name: "id", type: Number })
  @ApiBody({ type: UpdateUnitDto })
  @ApiOkResponse({ type: KulUnit })
  @ApiNotFoundGenericResponse()
  @ApiBadRequestGenericResponse()
  @ApiUnauthorizedGenericResponse()
  updateUnit(
    @Param("id", ParseIntGenericPipe) id: number,
    @Body() updateUnitDto: UpdateUnitDto,
  ): Promise<KulUnit> {
    return this.unitsService.updateById(id, updateUnitDto);
  }

  @Delete("by-id/:id")
  @Roles(UserRole.ADMIN)
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: "Remove Unit by ID",
    operationId: "removeUnit",
  })
  @ApiParam({ name: "id", type: Number })
  @ApiNoContentGenericResponse()
  @ApiNotFoundGenericResponse()
  @ApiBadRequestGenericResponse()
  @ApiUnauthorizedGenericResponse()
  async deleteUnit(
    @Param("id", ParseIntGenericPipe) id: number,
  ): Promise<void> {
    await this.unitsService.deleteUnit(id);
    return;
  }
}
