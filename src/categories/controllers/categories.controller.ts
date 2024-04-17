import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  NotFoundException,
  Param,
  Patch,
  Post,
  Query,
} from "@nestjs/common";
import {
  ApiBody,
  ApiCreatedResponse,
  ApiNotAcceptableResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from "@nestjs/swagger";
import { CategoriesService } from "@app/services/categories.service";
import { CreateCategoryDto } from "@app/dto/create-category.dto";
import { UpdateCategoryDto } from "@app/dto/update-category.dto";
import { AuthType, Tag, UserRole } from "@app/enums";
import {
  FindCategoriesQueryDto,
  FindManyCategoriesDto,
} from "@app/dto/find-categories-query.dto";
import {
  ActiveUser,
  ApiBadRequestGenericResponse,
  ApiInternalServerErrorGenericResponse,
  ApiNoContentGenericResponse,
  ApiNotFoundGenericResponse,
  ApiUnauthorizedGenericResponse,
  Auth,
  Roles,
} from "@app/decorators";
import { ParseIntGenericPipe } from "@app/pipes";
import { CategoryDto } from "@app/dto/category.dto";

@Controller("categories")
@ApiTags(Tag.Categories)
@ApiInternalServerErrorGenericResponse()
export class CategoriesController {
  constructor(private readonly categoriesService: CategoriesService) {}

  @Get()
  @Auth(AuthType.None)
  @ApiOperation({ summary: "Get all categories", operationId: "getCategories" })
  @ApiOkResponse({ type: FindManyCategoriesDto })
  getCategories(
    @Query() params?: FindCategoriesQueryDto,
  ): Promise<FindManyResponse<CategoryDto>> {
    return this.categoriesService.findAll(params);
  }

  @Get("by-id/:id")
  @Auth(AuthType.None)
  @ApiOperation({
    summary: "Get category by ID",
    operationId: "getCategoryById",
  })
  @ApiParam({ name: "id", type: "integer" })
  @ApiOkResponse({ type: CategoryDto })
  @ApiNotFoundGenericResponse()
  @ApiBadRequestGenericResponse()
  async getCategoryById(
    @Param("id", ParseIntGenericPipe) id: number,
  ): Promise<CategoryDto> {
    const category = await this.categoriesService.findOneById(id);
    if (!category) throw new NotFoundException();
    return category;
  }

  @Get("shop-categories")
  @Roles(UserRole.Shop)
  @Auth(AuthType.Cookie, AuthType.Bearer)
  @ApiOperation({
    summary: "Get shop categories",
    operationId: "getShopCategories",
  })
  @ApiOkResponse({ type: CategoryDto, isArray: true })
  @ApiUnauthorizedGenericResponse()
  @ApiNotAcceptableResponse()
  getShopCategories(
    @ActiveUser() user: ActiveUserData,
  ): Promise<CategoryDto[]> {
    return this.categoriesService.findShopCategories(user);
  }

  @Post()
  @Roles(UserRole.Admin)
  @Auth(AuthType.Cookie, AuthType.Bearer)
  @ApiOperation({
    summary: "Create category",
    operationId: "createCategory",
  })
  @ApiBody({ type: CreateCategoryDto })
  @ApiCreatedResponse({ type: CategoryDto })
  @ApiUnauthorizedGenericResponse()
  @ApiBadRequestGenericResponse()
  createCategory(
    @Body() createCategoryDto: CreateCategoryDto,
  ): Promise<CategoryDto> {
    return this.categoriesService.create(createCategoryDto);
  }

  @Patch("by-id/:id")
  @Roles(UserRole.Admin)
  @Auth(AuthType.Cookie, AuthType.Bearer)
  @ApiOperation({
    summary: "Update category by ID",
    operationId: "updateCategory",
  })
  @ApiParam({ name: "id", type: "integer" })
  @ApiBody({ type: UpdateCategoryDto })
  @ApiOkResponse({ type: CategoryDto })
  @ApiUnauthorizedGenericResponse()
  @ApiNotFoundGenericResponse()
  @ApiBadRequestGenericResponse()
  updateCategory(
    @Param("id", ParseIntGenericPipe) id: number,
    @Body() updateCategoryDto: UpdateCategoryDto,
  ): Promise<CategoryDto> {
    return this.categoriesService.updateById(id, updateCategoryDto);
  }

  @Delete("by-id/:id")
  @HttpCode(HttpStatus.NO_CONTENT)
  @Roles(UserRole.Admin)
  @Auth(AuthType.Cookie, AuthType.Bearer)
  @ApiOperation({
    summary: "Remove category by ID",
    operationId: "removeCategory",
  })
  @ApiParam({ name: "id", type: "integer" })
  @ApiNoContentGenericResponse()
  @ApiUnauthorizedGenericResponse()
  @ApiNotFoundGenericResponse()
  @ApiBadRequestGenericResponse()
  async removeCategory(
    @Param("id", ParseIntGenericPipe) id: number,
  ): Promise<void> {
    await this.categoriesService.removeById(id);
    return;
  }
}
