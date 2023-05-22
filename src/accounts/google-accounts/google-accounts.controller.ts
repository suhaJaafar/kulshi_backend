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
import { ApiTags } from '@nestjs/swagger';
import { CreateGoogleAccountDto } from './dto/create-google-account.dto';
import { UpdateGoogleAccountDto } from './dto/update-google-account.dto';

@Controller('accounts/google')
@ApiTags('Accounts')
export class GoogleAccountsController {
  constructor(private readonly googleAccountsService: GoogleAccountsService) {}

  @Get()
  findAll() {
    return this.googleAccountsService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.googleAccountsService.findOne(id);
  }

  @Post()
  create(@Body() createGoogleAccountDto: CreateGoogleAccountDto) {
    return this.googleAccountsService.create(createGoogleAccountDto);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updateGoogleAccountDto: UpdateGoogleAccountDto,
  ) {
    return this.googleAccountsService.update(id, updateGoogleAccountDto);
  }

  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(':id')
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
