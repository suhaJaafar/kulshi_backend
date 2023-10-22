import { IsIn, IsOptional, IsString } from "class-validator";
import { ApiProperty } from "@nestjs/swagger";
import { PaginationQueryDto } from "@app/dto/pagination-query.dto";
import { Category } from "@app/entities/category.entity";
import { findManyDto } from "@app/dto/find-many.dto";

const OrderProps: Array<keyof Category> = [
  "id",
  "name",
  "description",
  "createdAt",
  "updatedAt",
];

export class FindCategoriesQueryDto extends PaginationQueryDto {
  @IsOptional()
  @IsString()
  @IsIn(OrderProps)
  @ApiProperty({ required: false, enum: OrderProps })
  orderBy?: keyof Category;
}

export class FindManyCategoriesDto extends findManyDto<Category>(Category) {}
