import {
  IsEnum,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { SortOrder } from '../../enums';
import { Transform } from 'class-transformer';
import { parseStringInt } from '../../utils/parsers.util';

export class PaginationQueryDto {
  @IsOptional()
  @IsPositive()
  @IsNumber()
  @Transform(parseStringInt)
  @ApiProperty({ default: 10, required: false })
  limit?: number;

  @IsOptional()
  @IsNumber()
  @Transform(parseStringInt)
  @ApiProperty({ default: 0, required: false })
  offset?: number;

  @IsOptional()
  @IsEnum(SortOrder)
  @ApiProperty({ enum: SortOrder, required: false })
  order?: SortOrder;

  @IsOptional()
  @IsString()
  orderBy?: string;

  @IsOptional()
  @IsString()
  @ApiProperty({ required: false })
  query?: string;
}
