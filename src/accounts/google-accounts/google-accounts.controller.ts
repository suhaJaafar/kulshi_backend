import {
  BadRequestException,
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
import { GoogleAccountsService } from './google-accounts.service';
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
import { CreateGoogleAccountDto } from './dto/create-google-account.dto';
import { UpdateGoogleAccountDto } from './dto/update-google-account.dto';
import { Auth } from '../../iam/decorators/auth.decorator';
import { AuthType } from '../../iam/enums';
import { GoogleAccount } from './entities/google-account.entity';

@Controller('accounts/google')
@ApiTags('Accounts')
@Auth(AuthType.Cookie)
@ApiCookieAuth()
export class GoogleAccountsController {
  constructor(private readonly googleAccountsService: GoogleAccountsService) {}

  @Get()
  @ApiOperation({
    summary: 'Get all Google accounts',
    operationId: 'findAllGoogleAccount',
  })
  @ApiOkResponse({
    description: 'Return all Google accounts',
    type: [GoogleAccount],
  })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  findAll() {
    return this.googleAccountsService.findAll();
  }

  @Get(':id')
  @ApiOperation({
    summary: 'Get a Google account by id',
    operationId: 'findOneGoogleAccount',
  })
  @ApiOkResponse({
    description: 'Return a Google account by id',
    type: GoogleAccount,
  })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  @ApiBadRequestResponse({ description: 'Invalid request param' })
  @ApiParam({ name: 'id', type: 'string', format: 'uuid' })
  findOne(@Param('id') id: string) {
    return this.googleAccountsService.findOne(id);
  }

  @Post()
  @ApiOperation({
    summary: 'Create a Google account',
    operationId: 'createGoogleAccount',
  })
  @ApiOkResponse({
    description: 'Return a Google account',
    type: GoogleAccount,
  })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  @ApiBadRequestResponse({ description: 'Invalid request body' })
  @ApiBody({ type: CreateGoogleAccountDto })
  create(@Body() createGoogleAccountDto: CreateGoogleAccountDto) {
    return this.googleAccountsService.create(createGoogleAccountDto);
  }

  @Patch(':id')
  @ApiOperation({
    summary: 'Update a Google account',
    operationId: 'updateGoogleAccount',
  })
  @ApiOkResponse({
    description: 'Return a Google account',
    type: GoogleAccount,
  })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  @ApiBadRequestResponse({ description: 'Invalid request param and/or body' })
  @ApiBody({ type: UpdateGoogleAccountDto })
  @ApiParam({ name: 'id', type: 'string', format: 'uuid' })
  update(
    @Param('id') id: string,
    @Body() updateGoogleAccountDto: UpdateGoogleAccountDto,
  ) {
    return this.googleAccountsService.update(id, updateGoogleAccountDto);
  }

  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(':id')
  @ApiOperation({
    summary: 'Remove a Google account',
    operationId: 'removeGoogleAccount',
  })
  @ApiOkResponse({ description: 'Return nothing' })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  @ApiBadRequestResponse({ description: 'Invalid request param' })
  @ApiParam({ name: 'id', type: 'string', format: 'uuid' })
  async remove(@Param('id') id: string) {
    try {
      await this.googleAccountsService.remove(id);
      return;
    } catch (err) {
      console.log(err);
      throw new BadRequestException();
    }
  }
}
