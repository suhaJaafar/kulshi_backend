import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  NotAcceptableException,
} from '@nestjs/common';
import { OpeningHoursService } from './opening-hours.service';
import { CreateOpeningHourDto } from './dto/create-opening-hour.dto';
import { UpdateOpeningHourDto } from './dto/update-opening-hour.dto';
import { Auth } from 'src/iam/decorators/auth.decorator';
import { AuthType } from 'src/iam/enums';
import { Roles } from 'src/iam/authorization/decorators/roles/roles.decorator';
import { UserRole } from 'src/users/enums';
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
import { ActiveUserData } from 'src/iam/interfaces/active-user-data.interface';
import { ActiveUser } from 'src/iam/decorators/active-user.decorator';

@Controller('opening-hours')
@ApiTags('Opening Hours')
export class OpeningHoursController {
  constructor(private readonly openingHoursService: OpeningHoursService) {}

  @Post()
  @Auth(AuthType.Cookie, AuthType.Bearer)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Create Opening Hour',
    operationId: 'createOpeningHour',
  })
  @ApiBody({ type: CreateOpeningHourDto })
  @ApiCreatedResponse({ type: OpeningHour })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  @ApiBadRequestResponse({ description: 'Invalid request body' })
  async createOpeningHour(
    @ActiveUser() user: ActiveUserData,
    @Body() createOpeningHourDto: CreateOpeningHourDto,
  ) {
    const { sub: userId } = user;
    return await this.openingHoursService.create(createOpeningHourDto, userId);
  }

  @Get()
  @Auth(AuthType.Cookie, AuthType.Bearer)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Get all Opening Hours',
    operationId: 'getOpeningHours',
  })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  @ApiOkResponse({ type: [OpeningHour] })
  async getAllOpeningHours(): Promise<OpeningHour[]> {
    return this.openingHoursService.getAll();
  }

  @Get('by-id/:id')
  @Auth(AuthType.Cookie, AuthType.Bearer)
  @Roles(UserRole.ADMIN)
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Get Opening Hour by id',
    operationId: 'getOpeningHourById',
  })
  @ApiParam({ name: 'id', type: Number })
  @ApiOkResponse({ type: OpeningHour })
  @ApiNotFoundResponse({ description: 'Opening Hour not found' })
  @ApiBadRequestResponse({ description: 'Invalid ID in request' })
  async getOpeningHourById(@Param('id') id: number): Promise<OpeningHour> {
    return this.openingHoursService.getById(id);
  }

  @Patch('by-id/:id')
  @Auth(AuthType.Cookie, AuthType.Bearer)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Update a Opening Hour by ID',
    operationId: 'updateOpeningHourById',
  })
  @ApiParam({ name: 'id', type: Number })
  @ApiOkResponse({ type: OpeningHour })
  @ApiNotFoundResponse({ description: 'Opening Hour not found' })
  async updateOpeningHour(
    @Param('id') id: number,
    @Body() updateOpeningHourDto: UpdateOpeningHourDto,
  ): Promise<OpeningHour> {
    return this.openingHoursService.update(id, updateOpeningHourDto);
  }

  @Delete('by-id/:id')
  @Auth(AuthType.Cookie, AuthType.Bearer)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Remove Opening Hour by id',
    operationId: 'removeOpeningHour',
  })
  @ApiParam({ name: 'id', type: Number })
  @ApiNoContentResponse()
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  @ApiNotFoundResponse({ description: 'Opening Hour not found' })
  @ApiBadRequestResponse({ description: 'Invalid ID in request' })
  async deleteOpeningHour(@Param('id') id: number) {
    await this.openingHoursService.delete(id);
    return { success: true };
  }
}
