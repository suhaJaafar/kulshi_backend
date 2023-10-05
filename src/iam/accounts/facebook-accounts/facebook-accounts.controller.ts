import {
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  NotFoundException,
  Param,
  ParseUUIDPipe,
  Query,
} from '@nestjs/common';
import { FacebookAccountsService } from './facebook-accounts.service';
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
import { Auth } from '../../decorators/auth.decorator';
import { AuthType } from '../../enums';
import { FacebookAccount } from './entities/facebook-account.entity';
import { Roles } from '../../authorization/decorators/roles/roles.decorator';
import { UserRole } from '../../../users/enums';
import {
  FindFacebookAccountsQueryDto,
  FindManyFacebookAccountsDto,
} from './dto/find-facebook-accounts-query.dto';

@Controller('accounts/facebook')
@ApiTags('Facebook Accounts')
@Auth(AuthType.Cookie, AuthType.Bearer)
@Roles(UserRole.ADMIN)
@ApiCookieAuth()
@ApiUnauthorizedResponse({ description: 'Unauthorized' })
export class FacebookAccountsController {
  constructor(
    private readonly facebookAccountsService: FacebookAccountsService,
  ) {}

  @Get()
  @ApiOperation({
    summary: 'Get all Facebook accounts',
    operationId: 'getFacebookAccounts',
  })
  @ApiOkResponse({ type: FindManyFacebookAccountsDto })
  getFacebookAccounts(
    @Query() params?: FindFacebookAccountsQueryDto,
  ): Promise<FindManyResponse<FacebookAccount>> {
    return this.facebookAccountsService.findAll(params);
  }

  @Get('by-id/:id')
  @ApiOperation({
    summary: 'Get a Facebook account by ID',
    operationId: 'getFacebookAccountById',
  })
  @ApiOkResponse({ type: FacebookAccount })
  @ApiBadRequestResponse({ description: 'Invalid request param' })
  @ApiParam({ name: 'id', type: 'string', format: 'uuid' })
  async getFacebookAccountById(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<FacebookAccount> {
    const account = await this.facebookAccountsService.findOneById(id);
    if (!account) throw new NotFoundException();
    return account;
  }

  @Delete('by-id/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: 'Remove a Facebook account by ID',
    operationId: 'removeFacebookAccount',
  })
  @ApiNoContentResponse()
  @ApiBadRequestResponse({ description: 'Invalid request param' })
  @ApiParam({ name: 'id', type: 'string', format: 'uuid' })
  async removeFacebookAccount(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<void> {
    await this.facebookAccountsService.remove(id);
    return;
  }
}
