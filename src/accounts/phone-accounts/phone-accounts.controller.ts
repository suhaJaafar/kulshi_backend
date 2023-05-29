import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  NotFoundException,
  Param,
  ParseUUIDPipe,
  Patch,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBody,
  ApiCookieAuth,
  ApiNoContentResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { PhoneAccountsService } from './phone-accounts.service';
import { UpdatePhoneAccountDto } from './dto/update-phone-account.dto';
import { Auth } from '../../iam/decorators/auth.decorator';
import { AuthType } from '../../iam/enums';
import { PhoneAccount } from './entities/phone-account.entity';
import { Roles } from '../../iam/authorization/decorators/roles/roles.decorator';
import { UserRole } from '../../users/enums';

@Controller('accounts/phone')
@ApiTags('Accounts - Phone')
@Auth(AuthType.Cookie, AuthType.Bearer)
@Roles(UserRole.ADMIN)
@ApiCookieAuth()
@ApiUnauthorizedResponse({ description: 'Unauthorized' })
export class PhoneAccountsController {
  constructor(private readonly phoneAccountsService: PhoneAccountsService) {}

  @Get()
  @ApiOperation({
    summary: 'Get all phone accounts',
    operationId: 'getPhoneAccounts',
  })
  @ApiOkResponse({ type: [PhoneAccount] })
  getPhoneAccounts(): Promise<PhoneAccount[]> {
    return this.phoneAccountsService.findAll();
  }

  @Get('by-id/:id')
  @ApiOperation({
    summary: 'Get a phone account by id',
    operationId: 'getPhoneAccountById',
  })
  @ApiOkResponse({
    description: 'Return a phone account by id',
    type: PhoneAccount,
  })
  @ApiParam({ name: 'id', type: String, format: 'uuid' })
  async getPhoneAccountById(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<PhoneAccount> {
    const account = await this.phoneAccountsService.findOneById(id);
    if (!account) throw new NotFoundException();
    return account;
  }

  @Patch('by-id/:id')
  @ApiOperation({
    summary: 'Update a phone account by id',
    operationId: 'updatePhoneAccountById',
  })
  @ApiParam({ name: 'id', type: String, format: 'uuid' })
  @ApiBody({ type: UpdatePhoneAccountDto })
  @ApiOkResponse({ type: PhoneAccount })
  @ApiBadRequestResponse({ description: 'Invalid request param' })
  updatePhoneAccountById(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updatePhoneAccountDto: UpdatePhoneAccountDto,
  ) {
    return this.phoneAccountsService.update(id, updatePhoneAccountDto);
  }

  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete('by-id/:id')
  @ApiOperation({
    summary: 'Delete a phone account by id',
    operationId: 'removePhoneAccountById',
  })
  @ApiParam({ name: 'id', type: String, format: 'uuid' })
  @ApiNoContentResponse()
  @ApiBadRequestResponse({ description: 'Invalid request param' })
  removePhoneAccountById(@Param('id', ParseUUIDPipe) id: string) {
    return this.phoneAccountsService.remove(id);
  }
}
