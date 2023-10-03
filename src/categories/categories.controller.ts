import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  NotFoundException,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { CategoriesService } from './categories.service';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { Category } from './entities/category.entity';
import { AuthType } from '../iam/enums';
import { Auth } from '../iam/decorators/auth.decorator';
import { Roles } from '../iam/authorization/decorators/roles/roles.decorator';
import { UserRole } from '../users/enums';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiBody,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import {
  FindCategoriesQueryDto,
  FindManyCategoriesDto,
} from './dto/find-categories-query.dto';

@Controller('categories')
@ApiTags('Categories')
export class CategoriesController {
  constructor(private readonly categoriesService: CategoriesService) {}

  @Get()
  @Auth(AuthType.None)
  @ApiOperation({ summary: 'Get all categories', operationId: 'getCategories' })
  @ApiOkResponse({ type: FindManyCategoriesDto })
  getCategories(
    @Query() params?: FindCategoriesQueryDto,
  ): Promise<FindManyResponse<Category>> {
    return this.categoriesService.findAll(params);
  }

  @Get('by-id/:id')
  @Auth(AuthType.None)
  @ApiOperation({
    summary: 'Get category by ID',
    operationId: 'getCategoryById',
  })
  @ApiParam({ name: 'id', type: Number })
  @ApiOkResponse({ type: Category })
  @ApiNotFoundResponse()
  @ApiBadRequestResponse()
  async getCategoryById(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<Category> {
    const category = await this.categoriesService.findOneById(id);
    if (!category) throw new NotFoundException();
    return category;
  }

  @Post()
  @Roles(UserRole.ADMIN)
  @Auth(AuthType.Cookie, AuthType.Bearer)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Create category',
    operationId: 'createCategory',
  })
  @ApiBody({ type: CreateCategoryDto })
  @ApiCreatedResponse({ type: Category })
  @ApiUnauthorizedResponse()
  @ApiBadRequestResponse()
  createCategory(
    @Body() createCategoryDto: CreateCategoryDto,
  ): Promise<Category> {
    return this.categoriesService.create(createCategoryDto);
  }

  @Patch('by-id/:id')
  @Roles(UserRole.ADMIN)
  @Auth(AuthType.Cookie, AuthType.Bearer)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Update category by ID',
    operationId: 'updateCategory',
  })
  @ApiParam({ name: 'id', type: Number })
  @ApiBody({ type: UpdateCategoryDto })
  @ApiOkResponse({ type: Category })
  @ApiUnauthorizedResponse()
  @ApiNotFoundResponse()
  @ApiBadRequestResponse()
  updateCategory(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateCategoryDto: UpdateCategoryDto,
  ): Promise<Category> {
    return this.categoriesService.updateById(id, updateCategoryDto);
  }

  @Delete('by-id/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @Roles(UserRole.ADMIN)
  @Auth(AuthType.Cookie, AuthType.Bearer)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Remove category by ID',
    operationId: 'removeCategory',
  })
  @ApiParam({ name: 'id', type: Number })
  @ApiNoContentResponse()
  @ApiUnauthorizedResponse()
  @ApiNotFoundResponse()
  @ApiBadRequestResponse()
  async removeCategory(@Param('id', ParseIntPipe) id: number): Promise<void> {
    await this.categoriesService.removeById(id);
    return;
  }
}
