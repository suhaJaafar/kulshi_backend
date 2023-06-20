import { ApiProperty } from '@nestjs/swagger';
import { IsBooleanString } from 'class-validator';

export class CreateServiceDto {
  @ApiProperty({ example: 'Service Name' })
  name: string;

  @ApiProperty({ example: 'Short summary' })
  summary: string;

  @ApiProperty({ example: 'Text content (Supports Markdown)' })
  description: string;

  @ApiProperty({ example: 'Service Cost (should be a number)' })
  cost: number;

  @ApiProperty({ default: false })
  available: boolean;

  @ApiProperty({ type: 'number' })
  unitId: number;

  @ApiProperty({ type: 'string', format: 'binary' })
  cover: Express.Multer.File;

  @ApiProperty({ example: 'Shop ID' })
  shopId: string;
}

export class CreateServiceFormDataDto {
  @ApiProperty({ example: 'Service Name' })
  name: string;

  @ApiProperty({ example: 'Short summary' })
  summary: string;

  @ApiProperty({ example: 'Text content (Supports Markdown)' })
  description: string;

  @ApiProperty({ example: 'Service Cost (should be a number)' })
  cost: number;

  @IsBooleanString()
  @ApiProperty({ type: Boolean })
  available: string;

  @ApiProperty({ type: Number })
  unitId: number;

  @ApiProperty({ type: 'string', format: 'binary' })
  cover: Express.Multer.File;

  @ApiProperty({ example: 'Shop ID' })
  shopId: string;
}
