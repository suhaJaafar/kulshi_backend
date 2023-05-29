import {
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  NotFoundException,
  Param,
  ParseUUIDPipe,
} from '@nestjs/common';
import { GoogleAccountsService } from './google-accounts.service';
import {
  ApiBadRequestResponse,
  ApiCookieAuth,
  ApiNoContentResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { Auth } from '../../iam/decorators/auth.decorator';
import { AuthType } from '../../iam/enums';
import { GoogleAccount } from './entities/google-account.entity';
import { Roles } from '../../iam/authorization/decorators/roles/roles.decorator';
import { UserRole } from '../../users/enums';

@Controller('accounts/google')
@ApiTags('Accounts - Google')
@Auth(AuthType.Cookie, AuthType.Bearer)
@Roles(UserRole.ADMIN)
@ApiCookieAuth()
@ApiUnauthorizedResponse({ description: 'Unauthorized' })
export class GoogleAccountsController {
  constructor(private readonly googleAccountsService: GoogleAccountsService) {}

  @Get()
  @ApiOperation({
    summary: 'Get all Google accounts',
    operationId: 'getGoogleAccounts',
  })
  @ApiOkResponse({ type: [GoogleAccount] })
  getGoogleAccounts(): Promise<GoogleAccount[]> {
    return this.googleAccountsService.findAll();
  }

  @Get('by-id/:id')
  @ApiOperation({
    summary: 'Get a Google account by id',
    operationId: 'getGoogleAccountById',
  })
  @ApiOkResponse({ type: GoogleAccount })
  @ApiBadRequestResponse({ description: 'Invalid request param' })
  @ApiParam({ name: 'id', type: 'string', format: 'uuid' })
  async getGoogleAccountById(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<GoogleAccount> {
    const account = await this.googleAccountsService.findOneById(id);
    if (!account) throw new NotFoundException();
    return account;
  }

  @Delete('by-id/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: 'Remove a Google account by id',
    operationId: 'removeGoogleAccount',
  })
  @ApiNoContentResponse()
  @ApiBadRequestResponse({ description: 'Invalid request param' })
  @ApiParam({ name: 'id', type: 'string', format: 'uuid' })
  async removeGoogleAccount(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<void> {
    await this.googleAccountsService.remove(id);
    return;
  }
}
