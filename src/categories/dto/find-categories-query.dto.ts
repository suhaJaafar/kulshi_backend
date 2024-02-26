import { IsEnum, IsIn, IsOptional, IsString } from "class-validator";
import { ApiProperty } from "@nestjs/swagger";
import { PaginationQueryDto } from "@app/dto/pagination-query.dto";
import { Category } from "@app/entities/category.entity";
import { findManyDto } from "@app/dto/find-many.dto";
import { CategoryUses } from "../category.enum";
import { CategoryDto } from "@app/dto/category.dto";

const OrderProps: Array<keyof Category> = ["id", "name", "description"];

export class FindCategoriesQueryDto extends PaginationQueryDto {
  @IsOptional()
  @IsString()
  @IsIn(OrderProps)
  @ApiProperty({ required: false, enum: OrderProps })
  orderBy?: keyof Category;

  @IsOptional()
  @IsEnum(CategoryUses)
  @ApiProperty({
    required: false,
    enum: CategoryUses,
    default: CategoryUses.Shop,
  })
  usedFor?: CategoryUses;
}

export class FindManyCategoriesDto extends findManyDto<CategoryDto>(
  CategoryDto,
) {}
