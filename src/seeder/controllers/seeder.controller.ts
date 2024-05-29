import {
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Query,
} from "@nestjs/common";
import {
  ApiOkResponse,
  ApiOperation,
  ApiQuery,
  ApiTags,
} from "@nestjs/swagger";
import { User } from "@app/entities/user.entity";
import { SeederService } from "@app/services/seeder.service";
import { Shop } from "@app/entities/shop.entity";
import { KulUnit } from "@app/entities/unit.entity";
import { Category } from "@app/entities/category.entity";
import {
  ApiInternalServerErrorGenericResponse,
  ApiUnauthorizedGenericResponse,
  Auth,
  Roles,
} from "@app/decorators";
import { AuthType, Tag, UserRole } from "@app/enums";
import { GetSeedDto } from "@app/dto/get-seed.dto";
import { ParseEnumGenericPipe, ParseIntGenericPipe } from "@app/pipes";
import { PushChatMessageType } from "../constants";

@Controller("seeder")
@Roles(UserRole.Admin)
@Auth(AuthType.Bearer, AuthType.Cookie)
@ApiTags(Tag.Seeder)
@ApiInternalServerErrorGenericResponse()
export class SeederController {
  constructor(private readonly seederService: SeederService) {}

  @Get("seeds")
  @ApiOperation({ summary: "Get all seeds", operationId: "getSeeds" })
  @ApiOkResponse({ type: [GetSeedDto] })
  @ApiUnauthorizedGenericResponse()
  async getSeeds(): Promise<GetSeedDto[]> {
    return this.seederService.getSeeds();
  }

  @Post("users/:count")
  @ApiOperation({ summary: "Seed users", operationId: "seedUsers" })
  async seedUsers(
    @Param("count", ParseIntGenericPipe) count: number,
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
    @Param("count", ParseIntGenericPipe) count: number,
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
    @Param("count", ParseIntGenericPipe) count: number,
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

  @Post("chat")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: "Push a recent chat message",
    operationId: "pushChatMessage",
  })
  @ApiQuery({ name: "conversationId", type: Number })
  @ApiQuery({
    name: "type",
    enum: PushChatMessageType,
    enumName: "PushChatMessageType",
  })
  async pushChat(
    @Query("conversationId", ParseIntGenericPipe)
    conversationId: number,
    @Query("type", new ParseEnumGenericPipe(PushChatMessageType))
    type: PushChatMessageType,
  ): Promise<void> {
    await this.seederService.pushChat(conversationId, type);
  }
}
