import { Transform } from "class-transformer";
import { IsIn, IsNumber, IsOptional, IsString } from "class-validator";
import { ApiProperty } from "@nestjs/swagger";
import { PaginationQueryDto } from "@app/dto/pagination-query.dto";
import { Shop } from "@app/entities/shop.entity";
import { findManyDto } from "@app/dto/find-many.dto";
import { parseStringInt, parseStringIntArray } from "@app/utils";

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
}

export class FindNearShopsQueryDto extends FindShopsQueryDto {
  @ApiProperty({ type: "decimal", example: 12.37287323, required: false })
  @IsOptional()
  lat?: number;

  @ApiProperty({ type: "decimal", example: 0.237848734, required: false })
  @IsOptional()
  lng?: number;

  @IsNumber()
  @Transform(parseStringInt)
  @IsOptional()
  @ApiProperty({ example: 10000, required: false, type: "number" })
  maxDistance?: number;
}

export class FindManyShopsDto extends findManyDto<Shop>(Shop) {}
