import {
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsPositive,
  IsString,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { parseStringInt } from '../../common/utils/parsers.util';

export class SearchQueryDto {
  @IsString()
  @IsNotEmpty()
  @ApiProperty()
  query: string;

  @Transform(parseStringInt)
  @IsOptional()
  @IsInt()
  @IsPositive()
  @ApiProperty({ required: false })
  offset: number;

  @Transform(parseStringInt)
  @IsOptional()
  @IsInt()
  @IsPositive()
  @ApiProperty({ required: false })
  limit: number;
}
