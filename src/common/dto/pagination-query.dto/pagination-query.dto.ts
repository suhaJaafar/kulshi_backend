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

export class PaginationQueryDto {
  @IsOptional()
  @IsPositive()
  @IsNumber()
  @Transform(({ value }) => {
    const parsed = parseInt(value);
    if (isNaN(parsed)) return undefined;
    return parsed;
  })
  @ApiProperty({ default: 10, required: false })
  limit?: number;

  @IsOptional()
  @IsNumber()
  @Transform(({ value }) => {
    const parsed = parseInt(value);
    if (isNaN(parsed)) return undefined;
    return parsed;
  })
  @ApiProperty({ default: 0, required: false })
  offset?: number;

  @IsOptional()
  @IsEnum(SortOrder)
  @ApiProperty({ enum: SortOrder, required: false })
  order?: SortOrder;

  @IsOptional()
  @IsString()
  orderBy?: string;
}
