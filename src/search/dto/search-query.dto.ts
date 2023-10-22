import { IsInt, IsNotEmpty, IsOptional, IsString, Min } from "class-validator";
import { ApiProperty } from "@nestjs/swagger";
import { Transform } from "class-transformer";
import { parseStringInt } from "../../common/utils/parsers.util";

export class SearchQueryDto {
  @IsString()
  @IsNotEmpty()
  @ApiProperty()
  query: string;

  @Transform(parseStringInt)
  @IsOptional()
  @IsInt()
  @Min(0)
  @ApiProperty({ required: false })
  offset?: number;

  @Transform(parseStringInt)
  @IsOptional()
  @IsInt()
  @Min(0)
  @ApiProperty({ required: false })
  limit?: number;
}
