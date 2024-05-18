import { CategoryDto } from "@app/dto/category.dto";
import { findManyDto } from "@app/dto/find-many.dto";
import { PaginationQueryDto } from "@app/dto/pagination-query.dto";
import { Category } from "@app/entities/category.entity";
import { ApiProperty } from "@nestjs/swagger";
import { Transform } from "class-transformer";
import { IsBoolean, IsEnum, IsIn, IsOptional, IsString } from "class-validator";
import { CategoryUses } from "../category.enum";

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

  @IsOptional()
  @Transform(({ value }) => value === "true")
  @IsBoolean()
  @ApiProperty({
    required: false,
    type: Boolean,
    description: "Sort categories by view count",
  })
  sortByViews?: boolean;
}

export class FindManyCategoriesDto extends findManyDto<CategoryDto>(
  CategoryDto,
) {}
