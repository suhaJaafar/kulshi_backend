import {
    Body,
    Controller,
    Delete,
    Get,
    Param,
    ParseIntPipe,
    Patch,
    Post,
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

  @Controller('categories')
  @ApiTags('Categories')
  export class CategoriesController {
    constructor(private readonly categoriesService: CategoriesService) {}

    @Get()
    @Auth(AuthType.None)
    @ApiOperation({ summary: 'Get all categories', operationId: 'getCategories' })
    @ApiOkResponse({ type: [Category] })
    getCategories(): Promise<Category[]> {
      return this.categoriesService.findAll();
    }

    @Get('by-id/:id')
    @Auth(AuthType.None)
    @ApiOperation({
      summary: 'Get category by id',
      operationId: 'getCategoryById',
    })
    @ApiParam({ name: 'id', type: Number })
    @ApiOkResponse({ type: Category })
    @ApiNotFoundResponse({ description: 'Category not found' })
    @ApiBadRequestResponse({ description: 'Invalid ID in request' })
    getCategoryById(@Param('id', ParseIntPipe) id: number): Promise<Category> {
      return this.categoriesService.findOneById(id);
    }

    @Post()
  //   @Auth(AuthType.Cookie, AuthType.Bearer)
  //   @Roles(UserRole.ADMIN)
  //   @ApiBearerAuth()
  @Auth(AuthType.None)
    @ApiOperation({ summary: 'Create category', operationId: 'createCategory' })
    @ApiBody({ type: CreateCategoryDto })
    @ApiCreatedResponse({ type: Category })
  //   @ApiUnauthorizedResponse({ description: 'Unauthorized' })
    @ApiBadRequestResponse({ description: 'Invalid request body' })
    createCategory(
      @Body() createCategoryDto: CreateCategoryDto,
    ): Promise<Category> {
      return this.categoriesService.create(createCategoryDto);
    }

    @Patch('by-id/:id')
    @Auth(AuthType.Cookie, AuthType.Bearer)
    @Roles(UserRole.ADMIN)
    @ApiBearerAuth()
    @ApiOperation({
      summary: 'Update category by id',
      operationId: 'updateCategory',
    })
    @ApiParam({ name: 'id', type: Number })
    @ApiBody({ type: UpdateCategoryDto })
    @ApiOkResponse({ type: Category })
    @ApiUnauthorizedResponse({ description: 'Unauthorized' })
    @ApiNotFoundResponse({ description: 'Category not found' })
    @ApiBadRequestResponse({ description: 'Invalid request param or body' })
    updateCategory(
      @Param('id', ParseIntPipe) id: number,
      @Body() updateCategoryDto: UpdateCategoryDto,
    ): Promise<Category> {
      return this.categoriesService.updateById(id, updateCategoryDto);
    }

    @Delete('by-id/:id')
    @Auth(AuthType.Cookie, AuthType.Bearer)
    @Roles(UserRole.ADMIN)
    @ApiBearerAuth()
    @ApiOperation({
      summary: 'Remove category by id',
      operationId: 'removeCategory',
    })
    @ApiParam({ name: 'id', type: Number })
    @ApiNoContentResponse()
    @ApiUnauthorizedResponse({ description: 'Unauthorized' })
    @ApiNotFoundResponse({ description: 'Category not found' })
    @ApiBadRequestResponse({ description: 'Invalid ID in request' })
    removeCategory(@Param('id', ParseIntPipe) id: number): Promise<void> {
      return this.categoriesService.removeById(id);
    }
  }
