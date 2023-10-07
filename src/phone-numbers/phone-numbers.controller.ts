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
import { PhoneDto } from '../iam/authentication/phone/dto/phone.dto';
import { User } from '../users/entities/user.entity';
import { ActiveUser } from '../iam/decorators/active-user.decorator';
import { ActiveUserData } from '../iam/interfaces/active-user-data.interface';
import { VerifyOtpDto } from '../iam/authentication/phone/dto/verify-otp-dto';
import { PhoneAcceptedDto } from '../iam/authentication/phone/dto/phone-accepted.dto';

@Controller('phone-numbers')
@ApiCookieAuth()
@Auth(AuthType.Cookie, AuthType.Bearer)
@ApiTags('Phone Numbers')
@ApiUnauthorizedResponse()
export class PhoneNumbersController {
  constructor(private readonly phoneNumbersService: PhoneNumbersService) {}

  @Post()
  @Roles(UserRole.USER)
  @ApiOperation({
    summary: 'Create phone number',
    operationId: 'updateOwnPhone',
  })
  @ApiBody({ type: PhoneDto })
  @ApiCreatedResponse({ type: PhoneAcceptedDto })
  @ApiBadRequestResponse()
  updateOwnPhone(
    @ActiveUser() activeUser: ActiveUserData,
    @Body() phoneDto: PhoneDto,
  ): Promise<PhoneAcceptedDto> {
    return this.phoneNumbersService.updateOwnPhone(activeUser, phoneDto);
  }

  @Post('verify')
  @Roles(UserRole.USER)
  @ApiOperation({
    summary: 'Verify current user phone number',
    operationId: 'verifyAndCreateOwnPhoneNumber',
  })
  @ApiBody({ type: VerifyOtpDto })
  @ApiCreatedResponse({ type: User })
  @ApiBadRequestResponse()
  verifyAndCreateOwnPhoneNumber(
    @ActiveUser() activeUser: ActiveUserData,
    @Body() verifyOtpDto: VerifyOtpDto,
  ): Promise<User> {
    return this.phoneNumbersService.verifyAndCreateOwnPhoneNumber(
      activeUser,
      verifyOtpDto,
    );
  }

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
    operationId: 'updatePhoneNumberById',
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
    operationId: 'removePhoneNumberById',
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

  @Delete()
  @HttpCode(HttpStatus.NO_CONTENT)
  @Roles(UserRole.USER)
  @ApiOperation({
    summary: 'Remove current user phone number',
    operationId: 'removeOwnPhoneNumber',
  })
  @ApiNoContentResponse()
  @ApiNotFoundResponse()
  async deleteOwnPhoneNumber(
    @ActiveUser() activeUser: ActiveUserData,
  ): Promise<void> {
    await this.phoneNumbersService.deleteOwn(activeUser);
    return;
  }
}
