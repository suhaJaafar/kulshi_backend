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
@Roles(UserRole.SHOP, UserRole.ADMIN)
export class UnitsController {
  constructor(private readonly unitsService: UnitsService) {}

  @Post()
  @Roles(UserRole.ADMIN)
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  @ApiOperation({ summary: 'Create units', operationId: 'createUnit' })
  @ApiBody({ type: CreateUnitDto })
  @ApiCreatedResponse({ type: KulUnit })
  @ApiBadRequestResponse({ description: 'Invalid request body' })
  create(@Body() createUnitDto: CreateUnitDto) {
    return this.unitsService.create(createUnitDto);
  }

  @Get()
  @Roles(UserRole.SHOP, UserRole.ADMIN)
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  @ApiOperation({ summary: 'Get units', operationId: 'getUnits' })
  @ApiOkResponse({
    description: 'Units fetched successfully',
    type: FindManyUnitsDto,
  })
  async findAll(
    @Query() params?: FindUnitsQueryDto,
  ): Promise<FindManyResponse<KulUnit>> {
    return this.unitsService.findAll(params);
  }

  @Get('by-id/:id')
  @Roles(UserRole.SHOP, UserRole.ADMIN)
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  @ApiOperation({ summary: 'Get a unit by ID', operationId: 'getUnitById' })
  @ApiParam({ name: 'id', type: Number })
  @ApiOkResponse({ description: 'unit fetched successfully', type: KulUnit })
  @ApiNotFoundResponse({ description: 'unit not found' })
  async findOneById(@Param('id', ParseIntPipe) id: number): Promise<KulUnit> {
    return this.unitsService.findOneById(id);
  }

  @Patch('by-id/:id')
  @Roles(UserRole.ADMIN)
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  @ApiOperation({
    summary: 'Update Unit by id',
    operationId: 'updateUnit',
  })
  @ApiParam({ name: 'id', type: Number })
  @ApiBody({ type: UpdateUnitDto })
  @ApiOkResponse({ type: KulUnit })
  @ApiNotFoundResponse({ description: 'Unit not found' })
  @ApiBadRequestResponse({ description: 'Invalid request param or body' })
  updateUnit(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateUnitDto: UpdateUnitDto,
  ): Promise<KulUnit> {
    return this.unitsService.updateById(id, updateUnitDto);
  }

  @Delete('by-id/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @Roles(UserRole.ADMIN)
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  @ApiOperation({
    summary: 'Remove Unit by id',
    operationId: 'removeUnit',
  })
  @ApiParam({ name: 'id', type: Number })
  @ApiNoContentResponse()
  @ApiNotFoundResponse({ description: 'Unit not found' })
  @ApiBadRequestResponse({ description: 'Invalid ID in request' })
  async deleteUnit(@Param('id') id: number): Promise<void> {
    try {
      await this.unitsService.deleteUnit(id);
    } catch (err) {
      throw new NotFoundException('Unit not found');
    }
  }
}
