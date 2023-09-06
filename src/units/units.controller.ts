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
} from '@nestjs/common';
import { UnitsService } from './units.service';
import { CreateUnitDto } from './dto/create-unit.dto';
import { UpdateUnitDto } from './dto/update-unit.dto';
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
import { KulUnit } from './entities/unit.entity';
import { AuthType } from '../iam/enums';
import { Auth } from '../iam/decorators/auth.decorator';
import { UserRole } from '../users/enums';
import { Roles } from '../iam/authorization/decorators/roles/roles.decorator';
import {
  FindManyUnitsDto,
  FindUnitsQueryDto,
} from './dto/find-units-query.dto';

@Controller('units')
@ApiTags('Units')
@ApiCookieAuth()
@Auth(AuthType.Cookie, AuthType.Bearer)
export class UnitsController {
  constructor(private readonly unitsService: UnitsService) {}

  @Post()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Create units', operationId: 'createUnit' })
  @ApiBody({ type: CreateUnitDto })
  @ApiCreatedResponse({ type: KulUnit })
  @ApiBadRequestResponse()
  @ApiUnauthorizedResponse()
  create(@Body() createUnitDto: CreateUnitDto) {
    return this.unitsService.create(createUnitDto);
  }

  @Get()
  @Roles(UserRole.ADMIN, UserRole.SHOP)
  @ApiOperation({ summary: 'Get units', operationId: 'getUnits' })
  @ApiOkResponse({ type: FindManyUnitsDto })
  @ApiUnauthorizedResponse()
  async findAll(
    @Query() params?: FindUnitsQueryDto,
  ): Promise<FindManyResponse<KulUnit>> {
    return this.unitsService.findAll(params);
  }

  @Get('by-id/:id')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Get a unit by ID', operationId: 'getUnitById' })
  @ApiParam({ name: 'id', type: Number })
  @ApiOkResponse({ type: KulUnit })
  @ApiNotFoundResponse()
  @ApiUnauthorizedResponse()
  async findOneById(@Param('id', ParseIntPipe) id: number): Promise<KulUnit> {
    const unit = await this.unitsService.findOneById(id);
    if (!unit) throw new NotFoundException();
    return unit;
  }

  @Patch('by-id/:id')
  @Roles(UserRole.ADMIN)
  @ApiOperation({
    summary: 'Update Unit by ID',
    operationId: 'updateUnit',
  })
  @ApiParam({ name: 'id', type: Number })
  @ApiBody({ type: UpdateUnitDto })
  @ApiOkResponse({ type: KulUnit })
  @ApiNotFoundResponse()
  @ApiBadRequestResponse()
  @ApiUnauthorizedResponse()
  updateUnit(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateUnitDto: UpdateUnitDto,
  ): Promise<KulUnit> {
    return this.unitsService.updateById(id, updateUnitDto);
  }

  @Delete('by-id/:id')
  @Roles(UserRole.ADMIN)
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: 'Remove Unit by ID',
    operationId: 'removeUnit',
  })
  @ApiParam({ name: 'id', type: Number })
  @ApiNoContentResponse()
  @ApiNotFoundResponse()
  @ApiBadRequestResponse()
  @ApiUnauthorizedResponse()
  async deleteUnit(@Param('id', ParseIntPipe) id: number): Promise<void> {
    await this.unitsService.deleteUnit(id);
    return;
  }
}
