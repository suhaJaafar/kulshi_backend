import { ApiProperty } from "@nestjs/swagger";
import { Transform } from "class-transformer";
import { IsBoolean, IsIn, IsOptional, IsString } from "class-validator";
import { PaginationQueryDto } from "@app/dto/pagination-query.dto";
import { findManyDto } from "@app/dto/find-many.dto";
import { Banner } from "@app/entities/banner.entity";
import { parseStringBoolean } from "@app/utils";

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
