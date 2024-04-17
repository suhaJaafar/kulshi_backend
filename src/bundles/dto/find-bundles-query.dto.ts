import { IsBoolean, IsIn, IsOptional, IsString } from "class-validator";
import { Transform } from "class-transformer";
import { ApiProperty } from "@nestjs/swagger";
import { PaginationQueryDto } from "@app/dto/pagination-query.dto";
import { findManyDto } from "@app/dto/find-many.dto";
import { parseStringBoolean } from "@app/utils";
import { BundleDto } from "@app/dto/bundle.dto";

const OrderProps: Array<keyof BundleDto> = [
  "id",
  "name",
  "description",
  "price",
  "active",
];

export class FindBundlesQueryDto extends PaginationQueryDto {
  @IsOptional()
  @IsString()
  @IsIn(OrderProps)
  @ApiProperty({ required: false, enum: OrderProps })
  orderBy?: keyof BundleDto;

  @Transform(parseStringBoolean)
  @IsOptional()
  @IsBoolean()
  @ApiProperty({ required: false })
  active?: boolean;
}

export class FindManyBundlesDto extends findManyDto<BundleDto>(BundleDto) {}
