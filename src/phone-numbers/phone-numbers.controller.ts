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
  Query,
} from '@nestjs/common';
import { PhoneNumbersService } from './phone-numbers.service';
import { UpdatePhoneNumberDto } from './dto/update-phone-number.dto';
import {
  ApiBadRequestResponse,
  ApiBody,
  ApiCookieAuth,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { PhoneNumber } from './entities/phone-number.entity';
import { AuthType } from '../iam/enums';
import { Auth } from '../iam/decorators/auth.decorator';
import { Roles } from '../iam/authorization/decorators/roles/roles.decorator';
import { UserRole } from '../users/enums';
import {
  FindManyPhoneNumbersDto,
  FindPhoneNumbersQueryDto,
} from './dto/find-phone-numbers-query.dto';

@Controller('phone-numbers')
@ApiCookieAuth()
@Auth(AuthType.Cookie, AuthType.Bearer)
@ApiTags('Phone Numbers')
@ApiUnauthorizedResponse()
export class PhoneNumbersController {
  constructor(private readonly phoneNumbersService: PhoneNumbersService) {}

  @Get()
  @Roles(UserRole.ADMIN)
  @ApiOperation({
    summary: 'Get phone numbers',
    operationId: 'getPhoneNumbers',
  })
  @ApiOkResponse({ type: FindManyPhoneNumbersDto })
  findAllPhoneNumbers(
    @Query() params?: FindPhoneNumbersQueryDto,
  ): Promise<FindManyResponse<PhoneNumber>> {
    return this.phoneNumbersService.findAll(params);
  }

  @Get('by-id/:id')
  @Roles(UserRole.ADMIN)
  @ApiOperation({
    summary: 'Get a phone number by ID',
    operationId: 'getPhoneNumberById',
  })
  @ApiOkResponse({ type: PhoneNumber })
  @ApiNotFoundResponse()
  @ApiBadRequestResponse()
  async findOneById(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<PhoneNumber> {
    const phoneNumber = await this.phoneNumbersService.findOneById(id);
    if (!phoneNumber) {
      throw new NotFoundException('Phone number not found');
    }
    return phoneNumber;
  }

  @Patch('by-id/:id')
  @Roles(UserRole.ADMIN)
  @ApiOperation({
    summary: 'Update Phone number by ID',
    operationId: 'updatePhoneNumber',
  })
  @ApiParam({ name: 'id', type: Number })
  @ApiBody({ type: UpdatePhoneNumberDto })
  @ApiOkResponse({ type: PhoneNumber })
  @ApiNotFoundResponse()
  @ApiBadRequestResponse()
  updatePhoneNumberById(
    @Param('id', ParseIntPipe) id: number,
    @Body() updatePhoneNumberDto: UpdatePhoneNumberDto,
  ): Promise<PhoneNumber> {
    return this.phoneNumbersService.updateById(id, updatePhoneNumberDto);
  }

  @Delete('by-id/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @Roles(UserRole.ADMIN)
  @ApiOperation({
    summary: 'Remove Phone Number by ID',
    operationId: 'removePhoneNumber',
  })
  @ApiParam({ name: 'id', type: Number })
  @ApiNoContentResponse()
  @ApiNotFoundResponse()
  @ApiBadRequestResponse()
  async deletePhoneNumber(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<void> {
    await this.phoneNumbersService.delete(id);
    return;
  }
}
