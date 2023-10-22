import { ApiProperty } from "@nestjs/swagger";
import { PaginationQueryDto } from "../../common/dto/pagination-query.dto/pagination-query.dto";
import { IsBoolean, IsIn, IsOptional, IsString } from "class-validator";
import { findManyDto } from "../../common/dto/find-many.dto";
import { Banner } from "../entities/banner.entity";
import { Transform } from "class-transformer";
import { parseStringBoolean } from "../../common/utils/parsers.util";

const OrderProps: Array<keyof Banner> = [
  "id",
  "title",
  "content",
  "summary",
  "active",
  "startAt",
  "expireAt",
  "createdAt",
  "updatedAt",
];

export class FindBannersQueryDto extends PaginationQueryDto {
  @IsOptional()
  @IsString()
  @IsIn(OrderProps)
  @ApiProperty({ required: false, enum: OrderProps })
  orderBy?: keyof Banner;

  @Transform(parseStringBoolean)
  @IsOptional()
  @IsBoolean()
  @ApiProperty({
    name: "current",
    required: false,
    type: Boolean,
    description: "Current running banners. Status is ignored if this is true",
  })
  current?: boolean;

  @Transform(parseStringBoolean)
  @IsOptional()
  @IsBoolean()
  @ApiProperty({
    name: "active",
    required: false,
    type: Boolean,
    description: "Banner status (active or inactive)",
  })
  active?: boolean;
}

export class FindManyBannersDto extends findManyDto<Banner>(Banner) {}
