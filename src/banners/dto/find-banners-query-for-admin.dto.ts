import { ApiProperty } from "@nestjs/swagger";
import { Transform } from "class-transformer";
import { IsBoolean, IsOptional } from "class-validator";
import { findManyDto } from "@app/dto/find-many.dto";
import { parseStringBoolean } from "@app/utils";
import { FindBannersQueryDto } from "./find-banners-query.dto";
import { GetBannersDto } from "@app/dto/get-banners.dto";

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

export class FindManyBannersDto extends findManyDto<GetBannersDto>(
  GetBannersDto,
) {}
