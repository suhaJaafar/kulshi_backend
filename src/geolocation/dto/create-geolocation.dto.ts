import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class CreateGeolocationDto {
  @IsString()
  @ApiProperty({ example: 'Country Name' })
  country: string;

  @IsString()
  @IsOptional()
  @ApiProperty({ example: 'Post Code' })
  post_code_country?: number;

  @IsString()
  @ApiProperty({ example: 'State Name' })
  state: string;

  @IsString()
  @IsOptional()
  @ApiProperty({ example: 'Street Name' })
  street?: string;

  @IsString()
  @IsOptional()
  @ApiProperty({ example: 'Home Number', nullable: true })
  home_number?: number;

  @IsString()
  @IsOptional()
  @ApiProperty({ type: 'decimal', nullable: true })
  lat?: number;

  @IsString()
  @IsOptional()
  @ApiProperty({ type: 'decimal', nullable: true })
  lng?: number;
}
