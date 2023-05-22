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
import { ApiTags } from '@nestjs/swagger';
import { PhoneAccountsService } from './phone-accounts.service';
import { CreatePhoneAccountDto } from './dto/create-phone-account.dto';
import { UpdatePhoneAccountDto } from './dto/update-phone-account.dto';

@Controller('accounts/phone')
@ApiTags('Accounts')
export class PhoneAccountsController {
  constructor(private readonly phoneAccountsService: PhoneAccountsService) {}

  @Get()
  findAll() {
    return this.phoneAccountsService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.phoneAccountsService.findOne(id);
  }

  @Post()
  create(@Body() createPhoneAccountDto: CreatePhoneAccountDto) {
    return this.phoneAccountsService.create(createPhoneAccountDto);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updatePhoneAccountDto: UpdatePhoneAccountDto,
  ) {
    return this.phoneAccountsService.update(id, updatePhoneAccountDto);
  }

  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.phoneAccountsService.remove(id);
  }
}
