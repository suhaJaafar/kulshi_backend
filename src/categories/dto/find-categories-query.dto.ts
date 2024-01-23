import { IsBoolean, IsEnum, IsIn, IsOptional, IsString } from "class-validator";
import { ApiProperty } from "@nestjs/swagger";
import { PaginationQueryDto } from "@app/dto/pagination-query.dto";
import { Category } from "@app/entities/category.entity";
import { findManyDto } from "@app/dto/find-many.dto";
import { CategoryUses } from "../category.enum";
import { Transform } from "class-transformer";

const OrderProps: Array<keyof Category> = [
  "id",
  "name",
  "description",
  "usedFor",
  "createdAt",
  "updatedAt",
];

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

export class FindManyCategoriesDto extends findManyDto<Category>(Category) {}
