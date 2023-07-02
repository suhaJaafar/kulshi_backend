import { ApiProperty } from '@nestjs/swagger';
import {
  IsBooleanString,
  IsNumber,
  IsNumberString,
  IsOptional,
  IsString,
  IsUUID,
} from 'class-validator';

export class CreateServiceDto {
  @ApiProperty({ example: 'Service Name' })
  name: string;

  @ApiProperty({ example: 'Short summary' })
  summary: string;

  @ApiProperty({ example: 'Text content (Supports Markdown)' })
  description: string;

  @ApiProperty({ example: 199 })
  cost: number;

  @ApiProperty({ default: false })
  available: boolean;

  @ApiProperty()
  unitId: number;

  @ApiProperty({ type: 'string', format: 'binary', required: false })
  cover?: Express.Multer.File;

  @ApiProperty({ example: 'Shop ID' })
  shopId: string;
}

export class CreateServiceFormDataDto {
  @IsString()
  @ApiProperty({ example: 'Service Name' })
  name: string;

  @IsString()
  @ApiProperty({ example: 'Short summary' })
  summary: string;

  @IsString()
  @ApiProperty({ example: 'Text content (Supports Markdown)' })
  description: string;

  @IsNumber()
  @ApiProperty({ example: 199 })
  cost: number;

  @IsBooleanString()
  @ApiProperty()
  available: string;

  @IsNumber()
  @ApiProperty({ type: Number })
  unitId: number;

  @ApiProperty({ type: 'string', format: 'binary', required: false })
  @IsOptional()
  cover?: Express.Multer.File;

  @IsUUID()
  @ApiProperty({ example: 'Shop ID', format: 'uuid' })
  shopId: string;
}
