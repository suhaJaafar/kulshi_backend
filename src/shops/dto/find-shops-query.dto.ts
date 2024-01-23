import { Transform } from "class-transformer";
import {
  IsBoolean,
  IsIn,
  IsNumber,
  IsOptional,
  IsString,
} from "class-validator";
import { ApiProperty } from "@nestjs/swagger";
import { PaginationQueryDto } from "@app/dto/pagination-query.dto";
import { Shop } from "@app/entities/shop.entity";
import { findManyDto } from "@app/dto/find-many.dto";
import { parseStringIntArray } from "@app/utils";

const OrderProps: Array<keyof Shop> = [
  "id",
  "name",
  "bio",
  "description",
  "active",
  "approvedAt",
  "createdAt",
  "updatedAt",
];

export class FindShopsQueryDto extends PaginationQueryDto {
  @IsOptional()
  @IsString()
  @IsIn(OrderProps)
  @ApiProperty({ required: false, enum: OrderProps })
  orderBy?: keyof Shop;

  @Transform(parseStringIntArray)
  @IsOptional()
  @IsNumber({}, { each: true })
  @ApiProperty({ required: false, isArray: true, type: Number })
  categoriesIds?: number[];

  @IsOptional()
  @Transform(({ value }) => value === "true")
  @IsBoolean()
  @ApiProperty({
    required: false,
    type: Boolean,
    description: "Sort shops by view count",
  })
  sortByViews?: boolean;
}

export class FindManyShopsDto extends findManyDto<Shop>(Shop) {}
