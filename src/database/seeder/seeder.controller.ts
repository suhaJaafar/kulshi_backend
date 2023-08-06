import { Controller, Param, ParseIntPipe, Post } from '@nestjs/common';
import { ApiExcludeController, ApiTags } from '@nestjs/swagger';
import { User } from '../../users/entities/user.entity';
import { SeederService } from './seeder.service';
import { Shop } from '../../shops/entities/shop.entity';
import { Unit } from '../../units/entities/unit.entity';
import { Category } from '../../categories/entities/category.entity';
import { Roles } from '../../iam/authorization/decorators/roles/roles.decorator';
import { Auth } from '../../iam/decorators/auth.decorator';
import { AuthType } from '../../iam/enums';
import { UserRole } from '../../users/enums';

@Controller('seeder')
@Roles(UserRole.ADMIN)
@Auth(AuthType.Bearer, AuthType.Cookie)
// @ApiTags('Seeder')
// @ApiExcludeController()
export class SeederController {
  constructor(private readonly seederService: SeederService) {}

  @Post('users/:count')
  async seedUsers(
    @Param('count', ParseIntPipe) count: number,
  ): Promise<User[]> {
    return this.seederService.seedUsers(count);
  }

  @Post('shops/:count')
  async seedShops(
    @Param('count', ParseIntPipe) count: number,
  ): Promise<Shop[]> {
    return this.seederService.seedShops(count);
  }

  @Post('units')
  async seedUnits(): Promise<Unit[]> {
    return this.seederService.seedUnits();
  }

  @Post('categories/:count')
  async seedCategories(
    @Param('count', ParseIntPipe) count: number,
  ): Promise<Category[]> {
    return this.seederService.seedCategories(count);
  }
}
