import { Controller, Delete, Param, ParseIntPipe, Post } from '@nestjs/common';
import { ApiExcludeController, ApiOperation, ApiTags } from '@nestjs/swagger';
import { User } from '../../users/entities/user.entity';
import { SeederService } from './seeder.service';
import { Shop } from '../../shops/entities/shop.entity';
import { Unit } from '../../units/entities/unit.entity';
import { Category } from '../../categories/entities/category.entity';
import { Roles } from '../../iam/authorization/decorators/roles/roles.decorator';
import { Auth } from '../../iam/decorators/auth.decorator';
import { AuthType } from '../../iam/enums';
import { UserRole } from '../../users/enums';
import { config } from 'dotenv';

config();

@Controller('seeder')
@Roles(UserRole.ADMIN)
@Auth(AuthType.Bearer, AuthType.Cookie)
@ApiTags('Seeder')
@ApiExcludeController(process.env.NODE_ENV !== 'development')
export class SeederController {
  constructor(private readonly seederService: SeederService) {}

  @Post('users/:count')
  @ApiOperation({ summary: 'Seed users', operationId: 'seedUsers' })
  async seedUsers(
    @Param('count', ParseIntPipe) count: number,
  ): Promise<User[]> {
    return this.seederService.seedUsers(count);
  }

  @Delete('users')
  @ApiOperation({
    summary: 'Delete seeded users',
    operationId: 'deleteSeededUsers',
  })
  async deleteSeededUsers(): Promise<any> {
    return this.seederService.deleteSeededUsers();
  }

  @Post('shops/:count')
  @ApiOperation({ summary: 'Seed shops', operationId: 'seedShops' })
  async seedShops(
    @Param('count', ParseIntPipe) count: number,
  ): Promise<Shop[]> {
    return this.seederService.seedShops(count);
  }

  @Post('units')
  @ApiOperation({ summary: 'Seed units', operationId: 'seedUnits' })
  async seedUnits(): Promise<Unit[]> {
    return this.seederService.seedUnits();
  }

  @Post('categories/:count')
  @ApiOperation({ summary: 'Seed categories', operationId: 'seedCategories' })
  async seedCategories(
    @Param('count', ParseIntPipe) count: number,
  ): Promise<Category[]> {
    return this.seederService.seedCategories(count);
  }

  @Delete('categories')
  @ApiOperation({
    summary: 'Delete seeded categories',
    operationId: 'deleteSeededCategories',
  })
  async deleteSeededCategories(): Promise<any> {
    return this.seederService.deleteSeededCategories();
  }
}
