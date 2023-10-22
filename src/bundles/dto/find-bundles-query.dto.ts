import { PaginationQueryDto } from "../../common/dto/pagination-query.dto/pagination-query.dto";
import { IsBoolean, IsIn, IsOptional, IsString } from "class-validator";
import { ApiProperty } from "@nestjs/swagger";
import { Bundle } from "../entities/bundle.entity";
import { findManyDto } from "src/common/dto/find-many.dto";
import { Transform } from "class-transformer";
import { parseStringBoolean } from "../../common/utils/parsers.util";

const OrderProps: Array<keyof Bundle> = [
  "id",
  "name",
  "description",
  "price",
  "active",
  "createdAt",
  "updatedAt",
];

export class FindBundlesQueryDto extends PaginationQueryDto {
  @IsOptional()
  @IsString()
  @IsIn(OrderProps)
  @ApiProperty({ required: false, enum: OrderProps })
  orderBy?: keyof Bundle;

  @Transform(parseStringBoolean)
  @IsOptional()
  @IsBoolean()
  @ApiProperty({ required: false })
  active?: boolean;
}

export class FindManyBundlesDto extends findManyDto<Bundle>(Bundle) {}
