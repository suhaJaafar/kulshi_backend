import { ApiProperty, PickType } from '@nestjs/swagger';
import { IsInt, IsNumber } from 'class-validator';
import { Category } from '../entities/category.entity';

export class CreateCategoryDto extends PickType(Category, [
  'name',
  'description',
  'keywords',
]) {
  @IsNumber()
  @IsInt()
  @ApiProperty()
  imageId: number;
}
