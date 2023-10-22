import { PaginationQueryDto } from "../../common/dto/pagination-query.dto/pagination-query.dto";
import { IsIn, IsOptional, IsString } from "class-validator";
import { ApiProperty } from "@nestjs/swagger";
import { findManyDto } from "src/common/dto/find-many.dto";
import { ShopRequest } from "../../shop-request/entities/shop-request.entity";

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
}

export class FindManyShopRequestsDto extends findManyDto<ShopRequest>(
  ShopRequest,
) {}
