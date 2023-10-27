import {
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Post,
} from "@nestjs/common";
import {
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from "@nestjs/swagger";
import { User } from "@app/entities/user.entity";
import { SeederService } from "@app/services/seeder.service";
import { Shop } from "@app/entities/shop.entity";
import { KulUnit } from "@app/entities/unit.entity";
import { Category } from "@app/entities/category.entity";
import { Auth, Roles } from "@app/decorators";
import { AuthType, UserRole } from "@app/enums";
import { GetSeedDto } from "@app/dto/get-seed.dto";

@Controller("seeder")
@Roles(UserRole.ADMIN)
@Auth(AuthType.Bearer, AuthType.Cookie)
@ApiTags("Seeder")
export class SeederController {
  constructor(private readonly seederService: SeederService) {}

  @Get("seeds")
  @ApiOperation({ summary: "Get all seeds", operationId: "getSeeds" })
  @ApiOkResponse({ type: [GetSeedDto] })
  @ApiUnauthorizedResponse()
  async getSeeds(): Promise<GetSeedDto[]> {
    return this.seederService.getSeeds();
  }

  @Post("users/:count")
  @ApiOperation({ summary: "Seed users", operationId: "seedUsers" })
  async seedUsers(
    @Param("count", ParseIntPipe) count: number,
  ): Promise<User[]> {
    return this.seederService.seedUsers(count);
  }

  @Delete("users")
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: "Delete seeded users",
    operationId: "deleteSeededUsers",
  })
  async deleteSeededUsers(): Promise<void> {
    await this.seederService.deleteSeededUsers();
    return;
  }

  @Post("shops/:count")
  @ApiOperation({ summary: "Seed shops", operationId: "seedShops" })
  async seedShops(
    @Param("count", ParseIntPipe) count: number,
  ): Promise<Shop[]> {
    return this.seederService.seedShops(count);
  }

  @Delete("shops")
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: "Delete seeded shops",
    operationId: "deleteSeededShops",
  })
  async deleteSeededShops(): Promise<void> {
    await this.seederService.deleteSeededShops();
    return;
  }

  @Post("units")
  @ApiOperation({ summary: "Seed units", operationId: "seedUnits" })
  async seedUnits(): Promise<KulUnit[]> {
    return this.seederService.seedUnits();
  }

  @Delete("units")
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: "Delete seeded units",
    operationId: "deleteSeededUnits",
  })
  async deleteSeededUnits(): Promise<void> {
    await this.seederService.deleteSeededUnits();
    return;
  }

  @Post("categories/:count")
  @ApiOperation({ summary: "Seed categories", operationId: "seedCategories" })
  async seedCategories(
    @Param("count", ParseIntPipe) count: number,
  ): Promise<Category[]> {
    return this.seederService.seedCategories(count);
  }

  @Delete("categories")
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: "Delete seeded categories",
    operationId: "deleteSeededCategories",
  })
  async deleteSeededCategories(): Promise<void> {
    await this.seederService.deleteSeededCategories();
    return;
  }
}
