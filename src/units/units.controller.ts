import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  ParseIntPipe,
  NotFoundException,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { UnitsService } from './units.service';
import { CreateUnitDto } from './dto/create-unit.dto';
import { UpdateUnitDto } from './dto/update-unit.dto';
import {
  ApiBadRequestResponse,
  ApiBody,
  ApiCookieAuth,
  ApiCreatedResponse,
  ApiNotFoundResponse,
  ApiNoContentResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { Unit } from './entities/unit.entity';
import { AuthType } from 'src/iam/enums';
import { Auth } from 'src/iam/decorators/auth.decorator';
import { UserRole } from 'src/users/enums';
import { Roles } from 'src/iam/authorization/decorators/roles/roles.decorator';

@Controller('units')
@ApiTags('Units')
export class UnitsController {
  constructor(private readonly unitsService: UnitsService) {}

  @Post()
  @Auth(AuthType.Cookie, AuthType.Bearer)
  @Roles(UserRole.SHOP, UserRole.ADMIN)
  @ApiCookieAuth()
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  @ApiOperation({ summary: 'Create units', operationId: 'createUnits' })
  @ApiBody({ type: CreateUnitDto })
  @ApiCreatedResponse({ type: Unit })
  @ApiBadRequestResponse({ description: 'Invalid request body' })
  create(@Body() createUnitDto: CreateUnitDto) {
    return this.unitsService.create(createUnitDto);
  }

  @Get()
  @Auth(AuthType.Cookie, AuthType.Bearer)
  @Roles(UserRole.SHOP, UserRole.ADMIN)
  @ApiCookieAuth()
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  @ApiOperation({ summary: 'Get units', operationId: 'getUnits' })
  @ApiOkResponse({
    description: 'Units fetched successfully',
    type: [Unit],
  })
  async findAll(): Promise<Unit[]> {
    return this.unitsService.findAll();
  }

  @Get(':by-id/:id')
  @Auth(AuthType.Cookie, AuthType.Bearer)
  @Roles(UserRole.SHOP, UserRole.ADMIN)
  @ApiCookieAuth()
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  @ApiOperation({ summary: 'Get a unit by ID', operationId: 'getUnitById' })
  @ApiOkResponse({ description: 'unit fetched successfully', type: Unit })
  @ApiNotFoundResponse({ description: 'unit not found' })
  async findOneById(@Param('id', ParseIntPipe) id: number): Promise<Unit> {
    return this.unitsService.findOneById(id);
  }

  @Patch('by-id/:id')
  @Auth(AuthType.Cookie, AuthType.Bearer)
  @Roles(UserRole.ADMIN)
  @ApiCookieAuth()
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  @ApiOperation({
    summary: 'Update Unit by id',
    operationId: 'updateUnit',
  })
  @ApiParam({ name: 'id', type: Number })
  @ApiBody({ type: UpdateUnitDto })
  @ApiOkResponse({ type: Unit })
  @ApiNotFoundResponse({ description: 'Unit not found' })
  @ApiBadRequestResponse({ description: 'Invalid request param or body' })
  updateCategory(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateUnitDto: UpdateUnitDto,
  ): Promise<Unit> {
    return this.unitsService.updateById(id, updateUnitDto);
  }

  @Delete('by-id/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @Auth(AuthType.Cookie, AuthType.Bearer)
  @Roles(UserRole.ADMIN)
  @ApiCookieAuth()
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })  @ApiOperation({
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
