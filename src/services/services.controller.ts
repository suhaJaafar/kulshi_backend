import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
} from '@nestjs/common';
import { ServicesService } from './services.service';
import { CreateServiceDto } from './dto/create-service.dto';
import { UpdateServiceDto } from './dto/update-service.dto';
import { Auth } from 'src/iam/decorators/auth.decorator';
import { AuthType } from 'src/iam/enums';

@Controller('services')
export class ServicesController {
  constructor(private readonly servicesService: ServicesService) {}

  @Post()
  @Auth(AuthType.None)
  create(@Body() createServiceDto: CreateServiceDto) {
    return this.servicesService.create(createServiceDto);
  }

  @Get()
  @Auth(AuthType.None)
  findAll() {
    return this.servicesService.findAll();
  }

  @Get(':id')
  @Auth(AuthType.None)
  findOne(@Param('id') id: string) {
    return this.servicesService.findOne('' + id);
  }

  @Patch(':id')
  @Auth(AuthType.None)
  update(@Param('id') id: string, @Body() updateServiceDto: UpdateServiceDto) {
    return this.servicesService.update('' + id, updateServiceDto);
  }

  @Delete(':id')
  @Auth(AuthType.None)
  remove(@Param('id') id: string) {
    return this.servicesService.remove('' + id);
  }
}

// import {
//   Body,
//   Controller,
//   Delete,
//   Get,
//   Param,
//   Patch,
//   Post,
//   Query,
// } from '@nestjs/common';

// @Controller('coffees')
// export class CoffeesController {
//   @Get()
//   findAll(@Query() paginationQuery) {
//     const { limit, offset } = paginationQuery;
//     return `This action returns all coffees. Limit ${limit}, offset: ${offset}`;
//   }

//   @Get(':id')
//   findOne(@Param('id') id: string) {
//     return `This action returns #${id} coffee`;
//   }

//   @Post()
//   create(@Body() body) {
//     return body;
//     // return `This action creates a coffee`;
//   }

//   @Patch(':id')
//   update(@Param('id') id: string, @Body() body) {
//     return `This action updates #${id} coffee`;
//   }

//   @Delete(':id')
//   remove(@Param('id') id: string) {
//     return `This action removes #${id} coffee`;
//   }
// }
