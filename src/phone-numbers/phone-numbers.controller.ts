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
import { PhoneNumbersService } from './phone-numbers.service';
import { CreatePhoneNumberDto } from './dto/create-phone-number.dto';
import { UpdatePhoneNumberDto } from './dto/update-phone-number.dto';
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
} from '@nestjs/swagger';
import { PhoneNumber } from './entities/phone-number.entity';
import { AuthType } from 'src/iam/enums';
import { Auth } from 'src/iam/decorators/auth.decorator';
import { Roles } from 'src/iam/authorization/decorators/roles/roles.decorator';
import { UserRole } from 'src/users/enums';
import {
  FindManyPhoneNumbersDto,
  FindPhoneNumbersQueryDto,
} from './dto/find-phone-numbers-query.dto';

@Controller('phone-numbers')
@ApiCookieAuth()
@Auth(AuthType.Cookie, AuthType.Bearer)
@Roles(UserRole.ADMIN)
@ApiTags('Phone Numbers')
export class PhoneNumbersController {
  constructor(private readonly phoneNumbersService: PhoneNumbersService) {}

  @Post()
  @ApiOperation({
    summary: 'Create Phone number',
    operationId: 'createPhoneNumbers',
  })
  @ApiBody({ type: CreatePhoneNumberDto })
  @ApiCreatedResponse({ type: PhoneNumber })
  @ApiBadRequestResponse({ description: 'Invalid request body' })
  create(@Body() createPhoneNumberDto: CreatePhoneNumberDto) {
    return this.phoneNumbersService.create(createPhoneNumberDto);
  }

  @Get()
  @ApiOperation({
    summary: 'Get phone numbers',
    operationId: 'getPhoneNumbers',
  })
  @ApiOkResponse({
    description: 'Phone numbers fetched successfully',
    type: FindManyPhoneNumbersDto,
  })
  findAllPhoneNumbers(
    @Query() params?: FindPhoneNumbersQueryDto,
  ): Promise<FindManyResponse<PhoneNumber>> {
    return this.phoneNumbersService.findAll(params);
  }

  @Get(':by-id/:id')
  @ApiOperation({
    summary: 'Get a phone number by ID',
    operationId: 'getPhoneNumberById',
  })
  @ApiOkResponse({
    description: 'phone number fetched successfully',
    type: PhoneNumber,
  })
  @ApiNotFoundResponse({ description: 'phone number not found' })
  async findOneById(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<PhoneNumber> {
    return this.phoneNumbersService.findOneById(id);
  }

  @Patch('by-id/:id')
  @ApiOperation({
    summary: 'Update Phone number by id',
    operationId: 'updatePhoneNumber',
  })
  @ApiParam({ name: 'id', type: Number })
  @ApiBody({ type: UpdatePhoneNumberDto })
  @ApiOkResponse({ type: PhoneNumber })
  @ApiNotFoundResponse({ description: 'Phone Number not found' })
  @ApiBadRequestResponse({ description: 'Invalid request param or body' })
  updatePhoneNumberById(
    @Param('id', ParseIntPipe) id: number,
    @Body() updatePhoneNumberDto: UpdatePhoneNumberDto,
  ): Promise<PhoneNumber> {
    return this.phoneNumbersService.updateById(id, updatePhoneNumberDto);
  }

  @Delete('by-id/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: 'Remove Phone Number by id',
    operationId: 'removePhoneNumber',
  })
  @ApiParam({ name: 'id', type: Number })
  @ApiNoContentResponse()
  @ApiNotFoundResponse({ description: 'Phone Number not found' })
  @ApiBadRequestResponse({ description: 'Invalid ID in request' })
  async deletePhoneNumber(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<void> {
    try {
      await this.phoneNumbersService.delete(id);
    } catch (err) {
      throw new NotFoundException('Phone Number not found');
    }
  }
}
