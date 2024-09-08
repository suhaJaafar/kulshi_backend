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
  ApiAcceptedResponse,
  ApiBody,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from "@nestjs/swagger";
import { PhoneNumbersService } from "@app/services/phone-numbers.service";
import { UpdatePhoneNumberDto } from "@app/dto/update-phone-number.dto";
import { PhoneNumber } from "@app/entities/phone-number.entity";
import { AuthType, Tag, UserRole } from "@app/enums";
import {
  ActiveUser,
  ApiBadRequestGenericResponse,
  ApiInternalServerErrorGenericResponse,
  ApiNoContentGenericResponse,
  ApiNotFoundGenericResponse,
  ApiUnauthorizedGenericResponse,
  Auth,
  Roles,
} from "@app/decorators";
import {
  FindManyPhoneNumbersDto,
  FindPhoneNumbersQueryDto,
} from "@app/dto/find-phone-numbers-query.dto";
import { PhoneDto } from "@app/dto/phone.dto";
import { User } from "@app/entities/user.entity";
import { VerifyOtpDto } from "@app/dto/verify-otp-dto";
import { PhoneAcceptedDto } from "@app/dto/phone-accepted.dto";
import { ParseIntGenericPipe } from "@app/pipes";

@Controller("phone-numbers")
@Auth(AuthType.Cookie, AuthType.Bearer)
@ApiTags(Tag.PhoneNumbers)
@ApiUnauthorizedGenericResponse()
@ApiInternalServerErrorGenericResponse()
export class PhoneNumbersController {
  constructor(private readonly phoneNumbersService: PhoneNumbersService) {}

  @Post()
  @HttpCode(HttpStatus.ACCEPTED)
  @Roles(UserRole.User)
  @ApiOperation({
    summary: "Update user's phone number",
    operationId: "updateOwnPhone",
  })
  @ApiBody({ type: PhoneDto })
  @ApiAcceptedResponse({ type: PhoneAcceptedDto })
  @ApiBadRequestGenericResponse()
  updateOwnPhone(
    @ActiveUser() activeUser: ActiveUserData,
    @Body() phoneDto: PhoneDto,
  ): Promise<PhoneAcceptedDto> {
    return this.phoneNumbersService.updateOwnPhone(activeUser, phoneDto);
  }

  @Post("verify")
  @Roles(UserRole.User)
  @ApiOperation({
    summary: "Verify current user phone number",
    operationId: "verifyAndCreateOwnPhoneNumber",
  })
  @ApiBody({ type: VerifyOtpDto })
  @ApiCreatedResponse({ type: User })
  @ApiBadRequestGenericResponse()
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
  @Roles(UserRole.Admin)
  @ApiOperation({
    summary: "Get phone numbers",
    operationId: "getPhoneNumbers",
  })
  @ApiOkResponse({ type: FindManyPhoneNumbersDto })
  findAllPhoneNumbers(
    @Query() params?: FindPhoneNumbersQueryDto,
  ): Promise<FindManyResponse<PhoneNumber>> {
    return this.phoneNumbersService.findAll(params);
  }

  @Get("by-id/:id")
  @Roles(UserRole.Admin)
  @ApiOperation({
    summary: "Get a phone number by ID",
    operationId: "getPhoneNumberById",
  })
  @ApiOkResponse({ type: PhoneNumber })
  @ApiNotFoundGenericResponse()
  @ApiBadRequestGenericResponse()
  async findOneById(
    @Param("id", ParseIntGenericPipe) id: number,
  ): Promise<PhoneNumber> {
    const phoneNumber = await this.phoneNumbersService.findOneById(id);
    if (!phoneNumber) {
      throw new NotFoundException("Phone number not found");
    }
    return phoneNumber;
  }

  @Patch("by-id/:id")
  @Roles(UserRole.Admin)
  @ApiOperation({
    summary: "Update Phone number by ID",
    operationId: "updatePhoneNumberById",
  })
  @ApiParam({ name: "id", type: "integer" })
  @ApiBody({ type: UpdatePhoneNumberDto })
  @ApiOkResponse({ type: PhoneNumber })
  @ApiNotFoundGenericResponse()
  @ApiBadRequestGenericResponse()
  updatePhoneNumberById(
    @Param("id", ParseIntGenericPipe) id: number,
    @Body() updatePhoneNumberDto: UpdatePhoneNumberDto,
  ): Promise<PhoneNumber> {
    return this.phoneNumbersService.updateById(id, updatePhoneNumberDto);
  }

  @Delete("by-id/:id")
  @HttpCode(HttpStatus.NO_CONTENT)
  @Roles(UserRole.Admin)
  @ApiOperation({
    summary: "Remove Phone Number by ID",
    operationId: "removePhoneNumberById",
  })
  @ApiParam({ name: "id", type: "integer" })
  @ApiNoContentGenericResponse()
  @ApiNotFoundGenericResponse()
  @ApiBadRequestGenericResponse()
  async deletePhoneNumber(
    @Param("id", ParseIntGenericPipe) id: number,
  ): Promise<void> {
    await this.phoneNumbersService.delete(id);
    return;
  }

  @Delete()
  @HttpCode(HttpStatus.NO_CONTENT)
  @Roles(UserRole.User)
  @ApiOperation({
    summary: "Remove current user phone number",
    operationId: "removeOwnPhoneNumber",
  })
  @ApiNoContentGenericResponse()
  @ApiNotFoundGenericResponse()
  async deleteOwnPhoneNumber(
    @ActiveUser() activeUser: ActiveUserData,
  ): Promise<void> {
    await this.phoneNumbersService.deleteOwn(activeUser);
    return;
  }
}
