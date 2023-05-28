import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBody,
  ApiCookieAuth,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { PhoneAccountsService } from './phone-accounts.service';
import { CreatePhoneAccountDto } from './dto/create-phone-account.dto';
import { UpdatePhoneAccountDto } from './dto/update-phone-account.dto';
import { Auth } from '../../iam/decorators/auth.decorator';
import { AuthType } from '../../iam/enums';
import { PhoneAccount } from './entities/phone-account.entity';
import { Roles } from '../../iam/authorization/decorators/roles/roles.decorator';
import { UserRole } from '../../users/enums';

@Controller('accounts/phone')
@ApiTags('Accounts')
@Auth(AuthType.Cookie)
@Roles(UserRole.ADMIN)
@ApiCookieAuth()
export class PhoneAccountsController {
  constructor(private readonly phoneAccountsService: PhoneAccountsService) {}

  @Get()
  @ApiOperation({
    summary: 'Get all phone accounts',
    operationId: 'getAllPhoneAccounts',
  })
  @ApiOkResponse({
    description: 'Return all phone accounts',
    type: [PhoneAccount],
  })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  getAllPhoneAccounts() {
    return this.phoneAccountsService.findAll();
  }

  @Get(':id')
  @ApiOperation({
    summary: 'Get a phone account by id',
    operationId: 'getPhoneAccountById',
  })
  @ApiOkResponse({
    description: 'Return a phone account by id',
    type: PhoneAccount,
  })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  @ApiParam({ name: 'id', type: String, format: 'uuid' })
  getPhoneAccountById(@Param('id') id: string) {
    return this.phoneAccountsService.findOne(id);
  }

  @Post()
  @ApiOperation({
    summary: 'Create a phone account',
    operationId: 'createPhoneAccount',
  })
  @ApiOkResponse({ description: 'Return a phone account', type: PhoneAccount })
  @ApiBadRequestResponse({ description: 'Invalid request body' })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  @ApiBody({ type: CreatePhoneAccountDto })
  createPhoneAccount(@Body() createPhoneAccountDto: CreatePhoneAccountDto) {
    return this.phoneAccountsService.create(createPhoneAccountDto);
  }

  @Patch(':id')
  @ApiOperation({
    summary: 'Update a phone account',
    operationId: 'updatePhoneAccount',
  })
  @ApiOkResponse({ description: 'Return a phone account', type: PhoneAccount })
  @ApiBadRequestResponse({ description: 'Invalid request param' })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  @ApiParam({ name: 'id', type: String, format: 'uuid' })
  @ApiBody({ type: UpdatePhoneAccountDto })
  updatePhoneAccount(
    @Param('id') id: string,
    @Body() updatePhoneAccountDto: UpdatePhoneAccountDto,
  ) {
    return this.phoneAccountsService.update(id, updatePhoneAccountDto);
  }

  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(':id')
  @ApiOperation({
    summary: 'Delete a phone account',
    operationId: 'removePhoneAccount',
  })
  @ApiOkResponse({ description: 'Return nothing' })
  @ApiBadRequestResponse({ description: 'Invalid request param' })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  @ApiParam({ name: 'id', type: String, format: 'uuid' })
  removePhoneAccount(@Param('id') id: string) {
    return this.phoneAccountsService.remove(id);
  }
}
