import { Transform } from "class-transformer";
import { IsIn, IsNumber, IsOptional, IsString } from "class-validator";
import { ApiProperty, IntersectionType } from "@nestjs/swagger";
import { PaginationQueryDto } from "@app/dto/pagination-query.dto";
import { Shop } from "@app/entities/shop.entity";
import { findManyDto } from "@app/dto/find-many.dto";
import { parseStringInt, parseStringIntArray } from "@app/utils";
import { GetShopsDto } from "@app/dto/get-shops.dto";
import { GeolocationCoordinatesDto } from "@app/dto/geolocation-coordinates.dto";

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
  @ApiProperty({ required: false, isArray: true, type: "integer" })
  categoriesIds?: number[];
}

export class FindNearShopsQueryDto extends IntersectionType(
  FindShopsQueryDto,
  GeolocationCoordinatesDto,
) {
  @IsNumber()
  @Transform(parseStringInt)
  @IsOptional()
  @ApiProperty({ required: false, default: 10000, format: "double" })
  maxDistance?: number;
}

export class FindManyShopsDto extends findManyDto<GetShopsDto>(GetShopsDto) {}
