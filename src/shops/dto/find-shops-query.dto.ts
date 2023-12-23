import { Transform } from "class-transformer";
import {
  IsIn,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
} from "class-validator";
import { ApiProperty } from "@nestjs/swagger";
import { PaginationQueryDto } from "@app/dto/pagination-query.dto";
import { Shop } from "@app/entities/shop.entity";
import { findManyDto } from "@app/dto/find-many.dto";
import { parseStringInt, parseStringIntArray } from "@app/utils";
import { Decimal128 } from "typeorm";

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
  @ApiProperty({ type: Decimal128, default: 12.37287323, required: true })
  @IsNotEmpty()
  lat: number;

  @ApiProperty({ type: Decimal128, default: 0.237848734, required: true })
  @IsNotEmpty()
  lng: number;

  @IsNumber()
  @Transform(parseStringInt)
  @IsOptional()
  @ApiProperty({
    required: false,
    type: "number",
    default: 10000,
  })
  maxDistance?: number;
}

export class FindManyShopsDto extends findManyDto<Shop>(Shop) {}
