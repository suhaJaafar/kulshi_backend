import {
  IsEnum,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { SortOrder } from '../../enum';

export class PaginationQueryDto {
  @IsOptional()
  @IsPositive()
  @IsNumber()
  @ApiProperty({ default: 10, required: false })
  limit?: number;

  @IsOptional()
  @IsNumber()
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
