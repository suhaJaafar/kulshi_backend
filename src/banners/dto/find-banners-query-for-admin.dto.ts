import { ApiProperty } from "@nestjs/swagger";
import { Transform } from "class-transformer";
import { IsBoolean, IsIn, IsOptional, IsString } from "class-validator";
import { PaginationQueryDto } from "@app/dto/pagination-query.dto";
import { findManyDto } from "@app/dto/find-many.dto";
import { Banner } from "@app/entities/banner.entity";
import { parseStringBoolean } from "@app/utils";
import { FindBannersQueryDto } from "./find-banners-query.dto";


export class FindBannersQueryForAdminDto extends FindBannersQueryDto {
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
