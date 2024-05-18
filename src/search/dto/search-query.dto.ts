import {
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Min,
} from "class-validator";
import { ApiProperty } from "@nestjs/swagger";
import { Transform } from "class-transformer";
import { parseStringInt } from "@app/utils";

export class SearchQueryDto {
  @IsString()
  @IsNotEmpty()
  @ApiProperty()
  query: string;

  @Transform(parseStringInt)
  @IsOptional()
  @IsInt()
  @Min(0)
  @ApiProperty({ required: false, type: "integer" })
  offset?: number;

  @Transform(parseStringInt)
  @IsOptional()
  @IsInt()
  @Min(0)
  @ApiProperty({ required: false, type: "integer" })
  limit?: number;
}

export class SearchQueryLocationDto extends SearchQueryDto {
  @ApiProperty({ required: false, example: 12.37287323 })
  @IsOptional()
  lat: number;

  @ApiProperty({ required: false, example: 0.237848734 })
  @IsOptional()
  lng: number;

  @IsNumber()
  @Transform(parseStringInt)
  @IsOptional()
  @ApiProperty({ required: false, default: 5000 })
  radius?: number;
}
