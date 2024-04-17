import { ApiProperty } from "@nestjs/swagger";
import { Transform } from "class-transformer";
import { IsBoolean, IsIn, IsOptional, IsString } from "class-validator";
import { PaginationQueryDto } from "@app/dto/pagination-query.dto";
import { findManyDto } from "@app/dto/find-many.dto";
import { parseStringBoolean } from "@app/utils";
import { GetBannersDto } from "@app/dto/get-banners.dto";

const OrderProps: Array<keyof GetBannersDto> = [
  "id",
  "title",
  "summary",
  "active",
  "expireAt",
];

export class FindBannersQueryDto extends PaginationQueryDto {
  @IsOptional()
  @IsString()
  @IsIn(OrderProps)
  @ApiProperty({ required: false, enum: OrderProps })
  orderBy?: keyof GetBannersDto;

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
}

export class FindManyBannersDto extends findManyDto<GetBannersDto>(
  GetBannersDto,
) {}
