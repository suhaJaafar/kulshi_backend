import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { OpeningHoursService } from './opening-hours.service';
import { CreateOpeningHourDto } from './dto/create-opening-hour.dto';
import { UpdateOpeningHourDto } from './dto/update-opening-hour.dto';
import { Auth } from '../iam/decorators/auth.decorator';
import { AuthType } from '../iam/enums';
import { Roles } from '../iam/authorization/decorators/roles/roles.decorator';
import { UserRole } from '../users/enums';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiBody,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { OpeningHour } from './entities/opening-hour.entity';
import { ActiveUserData } from '../iam/interfaces/active-user-data.interface';
import { ActiveUser } from '../iam/decorators/active-user.decorator';
import {
  FindManyOpeningHoursDto,
  FindOpeningHoursQueryDto,
} from './dto/find-opening-hours-query.dto';

@Controller('opening-hours')
@ApiTags('Opening Hours')
export class OpeningHoursController {
  constructor(private readonly openingHoursService: OpeningHoursService) {}

  @Post()
  @Roles(UserRole.SHOP, UserRole.ADMIN)
  @Auth(AuthType.Cookie, AuthType.Bearer)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Create Opening Hour',
    operationId: 'createOpeningHour',
  })
  @ApiBody({ type: CreateOpeningHourDto })
  @ApiCreatedResponse({ type: OpeningHour })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  @ApiBadRequestResponse({ description: 'Invalid request body' })
  async create(
    @Body() dto: CreateOpeningHourDto,
    @ActiveUser() user: ActiveUserData,
  ): Promise<OpeningHour> {
    return await this.openingHoursService.createOpeningHourAsUser(dto, user);
  }

  @Get()
  @Auth(AuthType.Cookie, AuthType.Bearer)
  @ApiBearerAuth()
  @Roles(UserRole.ADMIN)
  @ApiOperation({
    summary: 'Get all Opening Hours',
    operationId: 'getOpeningHours',
  })
  @ApiOkResponse({ type: [OpeningHour] })
  getAllOpeningHours(
    @Query() params?: FindOpeningHoursQueryDto,
  ): Promise<FindManyResponse<OpeningHour>> {
    return this.openingHoursService.findAll(params);
  }

  @Get('by-shop/:shopId')
  @Auth(AuthType.None)
  @ApiOperation({
    summary: 'Get Opening Hours by shop ID',
    operationId: 'getOpeningHoursByShopId',
  })
  @ApiParam({
    name: 'shopId',
    type: String,
    format: 'uuid',
    example: 'ebf4068a-09b3-45ff-ab1a-bdf1c8de0e07',
  })
  @ApiOkResponse({ type: [OpeningHour] })
  @ApiNotFoundResponse({ description: 'Shop not found' })
  @ApiBadRequestResponse({ description: 'Invalid ID in request' })
  async getOpeningHoursByShopId(
    @Param('shopId') shopId: string,
  ): Promise<OpeningHour[]> {
    return this.openingHoursService.findAllByShopId(shopId);
  }

  @Get('by-id/:id')
  @Roles(UserRole.SHOP)
  @Auth(AuthType.Cookie, AuthType.Bearer)
  @ApiBearerAuth()
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  @ApiOperation({
    summary: 'Get Opening Hour by ID',
    operationId: 'getOpeningHourById',
  })
  @ApiParam({ name: 'id', type: Number })
  @ApiOkResponse({ type: FindManyOpeningHoursDto })
  @ApiNotFoundResponse({ description: 'Opening Hour not found' })
  @ApiBadRequestResponse({ description: 'Invalid ID in request' })
  async getOpeningHourById(@Param('id') id: number): Promise<OpeningHour> {
    return this.openingHoursService.findOne(id);
  }

  @Patch('by-id/:id')
  @Roles(UserRole.SHOP)
  @Auth(AuthType.Cookie, AuthType.Bearer)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Update a Opening Hour by ID',
    operationId: 'updateOpeningHourById',
  })
  @ApiParam({ name: 'id', type: Number })
  @ApiOkResponse({ type: OpeningHour })
  @ApiNotFoundResponse({ description: 'Opening Hour not found' })
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateOpeningHourDto: UpdateOpeningHourDto,
    @ActiveUser() user: ActiveUserData,
  ): Promise<OpeningHour> {
    return this.openingHoursService.updateByShopOwner(
      id,
      updateOpeningHourDto,
      user,
    );
  }

  @Delete('by-id/:id')
  @Roles(UserRole.SHOP)
  @Auth(AuthType.Cookie, AuthType.Bearer)
  @ApiBearerAuth()
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: 'Remove Opening Hour by ID',
    operationId: 'removeOpeningHour',
  })
  @ApiParam({ name: 'id', type: Number })
  @ApiNoContentResponse()
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  @ApiNotFoundResponse({ description: 'Opening Hour not found' })
  @ApiBadRequestResponse({ description: 'Invalid ID in request' })
  async removeOpeningHour(
    @Param('id', ParseIntPipe) id: number,
    @ActiveUser() user: ActiveUserData,
  ): Promise<void> {
    await this.openingHoursService.removeOpeningHourByIdAndOwner(id, user);
  }
}
