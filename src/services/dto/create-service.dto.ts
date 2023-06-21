import { ApiProperty } from '@nestjs/swagger';
import { IsBooleanString, IsNumberString, IsString } from 'class-validator';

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
  @IsString()
  @ApiProperty({ example: 'Service Name' })
  name: string;

  @IsString()
  @ApiProperty({ example: 'Short summary' })
  summary: string;

  @IsString()
  @ApiProperty({ example: 'Text content (Supports Markdown)' })
  description: string;

  @IsNumberString()
  @ApiProperty({ example: 'Service Cost (should be a number)' })
  cost: number;

  @IsBooleanString()
  @ApiProperty({ type: Boolean })
  available: string;

  @IsNumberString()
  @ApiProperty({ type: Number })
  unitId: number;

  @ApiProperty({ type: 'string', format: 'binary' })
  cover: Express.Multer.File;

  @IsString()
  @ApiProperty({ example: 'Shop ID' })
  shopId: string;
}
