import {
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateShopDto {
  @IsString()
  @ApiProperty()
  name: string;

  @IsString()
  @ApiProperty()
  bio: string;

  @IsString()
  @ApiProperty()
  description: string;

  @IsUUID('all')
  @ApiProperty({ format: 'uuid' })
  userId: string;

  @IsNotEmpty()
  @IsNumber(undefined, { each: true })
  @ApiProperty({ type: 'number', isArray: true })
  categoriesIds: number[];

  @ApiProperty({ type: 'number' })
  @IsNumber()
  post_code: number;

  @ApiProperty({ type: 'number' })
  @IsNumber()
  phone_number: number;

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
