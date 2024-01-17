import { ApiProperty } from "@nestjs/swagger";
import { IsBoolean, IsIn, IsOptional, IsString } from "class-validator";
import { PaginationQueryDto } from "@app/dto/pagination-query.dto";
import { findManyDto } from "@app/dto/find-many.dto";
import { ShopRequest } from "@app/entities/shop-request.entity";
import { Transform } from "class-transformer";
import { parseStringBoolean } from "@app/utils";

const OrderProps: Array<keyof ShopRequest> = [
  "id",
  "name",
  "lng",
  "lat",
  "country",
  "state",
  "countryCode",
  "createdAt",
  "updatedAt",
  "deletedAt",
];

export class FindShopRequestsQueryDto extends PaginationQueryDto {
  @IsOptional()
  @IsString()
  @IsIn(OrderProps)
  @ApiProperty({ required: false, enum: OrderProps })
  orderBy?: keyof ShopRequest;

  @IsOptional()
  @IsString()
  @ApiProperty({ required: false })
  country?: string;

  @Transform(parseStringBoolean)
  @IsOptional()
  @IsBoolean()
  @ApiProperty({ required: false })
  includedResolved?: boolean;
}

export class FindManyShopRequestsDto extends findManyDto<ShopRequest>(
  ShopRequest,
) {}
