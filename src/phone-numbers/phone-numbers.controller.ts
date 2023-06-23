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
import { PhoneNumbersService } from './phone-numbers.service';
import { CreatePhoneNumberDto } from './dto/create-phone-number.dto';
import { UpdatePhoneNumberDto } from './dto/update-phone-number.dto';
import {
  ApiBadRequestResponse,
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
import { PhoneNumber } from './entities/phone-number.entity';
import { AuthType } from 'src/iam/enums';
import { Auth } from 'src/iam/decorators/auth.decorator';

@Controller('phone-numbers')
@ApiTags('Phone-numbers')
export class PhoneNumbersController {
  constructor(private readonly phoneNumbersService: PhoneNumbersService) {}

  @Post()
  @Auth(AuthType.None)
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
  @Auth(AuthType.None)
  @ApiOperation({
    summary: 'Get phone numbers',
    operationId: 'getPhoneNumbers',
  })
  @ApiOkResponse({
    description: 'Phone numbers fetched successfully',
    type: [PhoneNumber],
  })
  async findAll(): Promise<PhoneNumber[]> {
    return this.phoneNumbersService.findAll();
  }

  @Get(':by-id/:id')
  @Auth(AuthType.None)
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
  @Auth(AuthType.None)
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
  @Auth(AuthType.None)
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: 'Remove Phone Number by id',
    operationId: 'removePhoneNumber',
  })
  @ApiParam({ name: 'id', type: Number })
  @ApiNoContentResponse()
  @ApiNotFoundResponse({ description: 'Phone Number not found' })
  @ApiBadRequestResponse({ description: 'Invalid ID in request' })
  async deletephoneNumber(@Param('id') id: number): Promise<void> {
    try {
      await this.phoneNumbersService.deletePhnoeNumber(id);
    } catch (err) {
      throw new NotFoundException('Phone Number not found');
    }
  }
}
