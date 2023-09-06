import {
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Post,
} from '@nestjs/common';
import {
  ApiCookieAuth,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { User } from '../../users/entities/user.entity';
import { SeederService } from './seeder.service';
import { Shop } from '../../shops/entities/shop.entity';
import { KulUnit } from '../../units/entities/unit.entity';
import { Category } from '../../categories/entities/category.entity';
import { Roles } from '../../iam/authorization/decorators/roles/roles.decorator';
import { Auth } from '../../iam/decorators/auth.decorator';
import { AuthType } from '../../iam/enums';
import { UserRole } from '../../users/enums';
import { GetSeedDto } from './dto/get-seed.dto';

@Controller('seeder')
@Roles(UserRole.ADMIN)
@Auth(AuthType.Bearer, AuthType.Cookie)
@ApiCookieAuth()
@ApiTags('Seeder')
export class SeederController {
  constructor(private readonly seederService: SeederService) {}

  @Get('seeds')
  @ApiOperation({ summary: 'Get all seeds', operationId: 'getSeeds' })
  @ApiOkResponse({ type: [GetSeedDto] })
  @ApiUnauthorizedResponse()
  async getSeeds(): Promise<GetSeedDto[]> {
    return this.seederService.getSeeds();
  }

  @Post('users/:count')
  @ApiOperation({ summary: 'Seed users', operationId: 'seedUsers' })
  async seedUsers(
    @Param('count', ParseIntPipe) count: number,
  ): Promise<User[]> {
    return this.seederService.seedUsers(count);
  }

  @Delete('users')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: 'Delete seeded users',
    operationId: 'deleteSeededUsers',
  })
  async deleteSeededUsers(): Promise<void> {
    await this.seederService.deleteSeededUsers();
    return;
  }

  @Post('shops/:count')
  @ApiOperation({ summary: 'Seed shops', operationId: 'seedShops' })
  async seedShops(
    @Param('count', ParseIntPipe) count: number,
  ): Promise<Shop[]> {
    return this.seederService.seedShops(count);
  }

  @Delete('shops')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: 'Delete seeded shops',
    operationId: 'deleteSeededShops',
  })
  async deleteSeededShops(): Promise<void> {
    await this.seederService.deleteSeededShops();
    return;
  }

  @Post('units')
  @ApiOperation({ summary: 'Seed units', operationId: 'seedUnits' })
  async seedUnits(): Promise<KulUnit[]> {
    return this.seederService.seedUnits();
  }

  @Delete('units')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: 'Delete seeded units',
    operationId: 'deleteSeededUnits',
  })
  async deleteSeededUnits(): Promise<void> {
    await this.seederService.deleteSeededUnits();
    return;
  }

  @Post('categories/:count')
  @ApiOperation({ summary: 'Seed categories', operationId: 'seedCategories' })
  async seedCategories(
    @Param('count', ParseIntPipe) count: number,
  ): Promise<Category[]> {
    return this.seederService.seedCategories(count);
  }

  @Delete('categories')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: 'Delete seeded categories',
    operationId: 'deleteSeededCategories',
  })
  async deleteSeededCategories(): Promise<void> {
    await this.seederService.deleteSeededCategories();
    return;
  }
}
