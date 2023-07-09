import {
  IsEnum,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { SortOrder } from '../../enum';

export class PaginationQueryDto<T> {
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
  @IsString()
  @ApiProperty({ required: false, type: String })
  orderBy?: T;

  @IsOptional()
  @IsEnum(SortOrder)
  @ApiProperty({ enum: SortOrder, required: false })
  order?: SortOrder;
}
