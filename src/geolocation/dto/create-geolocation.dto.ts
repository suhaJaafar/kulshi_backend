import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, IsOptional, IsString } from 'class-validator';

export class CreateGeolocationDto {
  @ApiProperty({ type: 'string' })
  @IsString()
  @IsOptional()
  country?: string;

  @ApiProperty({ type: 'number' })
  @IsNumber()
  @IsOptional()
  post_code_country?: number;

  @ApiProperty({ type: 'string' })
  @IsString()
  @IsOptional()
  state?: string;

  @ApiProperty({ type: 'string' })
  @IsString()
  @IsOptional()
  street?: string;

  @ApiProperty({ type: 'number' })
  @IsNumber()
  @IsOptional()
  home_number?: number;

  @ApiProperty({ type: 'number' })
  @IsNumber()
  @IsOptional()
  lat?: number;

  @ApiProperty({ type: 'number' })
  @IsNumber()
  @IsOptional()
  lng?: number;
}
