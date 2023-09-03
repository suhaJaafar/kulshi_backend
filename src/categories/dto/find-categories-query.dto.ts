import { PaginationQueryDto } from '../../common/dto/pagination-query.dto/pagination-query.dto';
import { Category } from '../entities/category.entity';
import { IsIn, IsOptional, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { findManyDto } from 'src/common/dto/find-many.dto';

const CategoryProps: Array<keyof Category> = [
  'name',
  'description',
  'keywords',
  'image',
  'createdAt',
  'updatedAt',
];

export class FindCategoriesQueryDto extends PaginationQueryDto {
  @IsOptional()
  @IsString()
  @IsIn(CategoryProps)
  @ApiProperty({ required: false, type: String })
  orderBy?: keyof Category;
}

export class FindManyCategoriesDto extends findManyDto<Category>(Category) {}
