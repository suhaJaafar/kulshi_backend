import { CategoryDto } from "@app/dto/category.dto";
import { findManyDto } from "@app/dto/find-many.dto";
import { PaginationQueryDto } from "@app/dto/pagination-query.dto";
import { Category } from "@app/entities/category.entity";
import { ApiProperty } from "@nestjs/swagger";
import { IsEnum, IsIn, IsOptional, IsString } from "class-validator";
import { CategoryUses } from "../category.enum";

const OrderProps: Array<keyof Category | "popularity"> = [
  "id",
  "name",
  "description",
  "popularity",
];

export class FindCategoriesQueryDto extends PaginationQueryDto {
  @IsOptional()
  @IsString()
  @IsIn(OrderProps)
  @ApiProperty({ required: false, enum: OrderProps })
  orderBy?: keyof Category | "popularity";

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
