import { IsNumber, IsOptional, IsPositive } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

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
}
