import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, IsOptional, IsString } from 'class-validator';

export class CreateGeolocationDto {
  @IsString()
  @ApiProperty({ example: 'Iraq' })
  country: string;

  @IsString()
  @ApiProperty({ example: 'Baghdad' })
  state: string;

  @IsNumber()
  @IsOptional()
  @ApiProperty({ example: 12345 })
  post_code?: number;

  @IsString()
  @IsOptional()
  @ApiProperty({ example: 'Haifa street', nullable: true })
  street?: string;

  @IsNumber()
  @IsOptional()
  @ApiProperty({ example: 100, nullable: true })
  home_number?: number;

  @IsNumber()
  @ApiProperty({ type: Number, example: 0.1344323 })
  lat: number;

  @IsNumber()
  @ApiProperty({ type: Number, example: 1.2343454 })
  lng: number;
}
