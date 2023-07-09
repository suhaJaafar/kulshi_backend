import { PaginationQueryDto } from '../../common/dto/pagination-query.dto/pagination-query.dto';
import { Category } from '../entities/category.entity';
import { IsIn, IsOptional, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

const CategoryProps: Array<keyof Category> = [
  'id',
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
