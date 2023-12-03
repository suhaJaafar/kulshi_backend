import { IsEnum, IsIn, IsOptional, IsString } from "class-validator";
import { ApiProperty } from "@nestjs/swagger";
import { PaginationQueryDto } from "@app/dto/pagination-query.dto";
import { Category } from "@app/entities/category.entity";
import { findManyDto } from "@app/dto/find-many.dto";
import { CategoryOwnerType } from "../category.enum";

const OrderProps: Array<keyof Category> = [
  "id",
  "name",
  "description",
  "ownerType",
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
  @IsEnum(CategoryOwnerType)
  @ApiProperty({
    required: false,
    enum: CategoryOwnerType,
    default: CategoryOwnerType.SHOP,
  })
  type?: CategoryOwnerType;
}

export class FindManyCategoriesDto extends findManyDto<Category>(Category) {}
