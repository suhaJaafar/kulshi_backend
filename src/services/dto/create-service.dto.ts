import { ApiProperty } from '@nestjs/swagger';
import {
  IsBooleanString,
  IsNumberString,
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

  @ApiProperty({ example: 'Service Cost' })
  cost: number;

  @ApiProperty({ default: false })
  available: boolean;

  @ApiProperty()
  unitId: number;

  @ApiProperty({ type: 'string', format: 'binary' })
  cover: Express.Multer.File;

  //   @ApiProperty({ example: 'User ID' })
  //   userId: string;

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
  @ApiProperty({ example: 'Service Cost' })
  cost: number;

  @IsBooleanString()
  @ApiProperty()
  available: string;

  @IsNumberString()
  @ApiProperty({ type: Number })
  unitId: number;

  @ApiProperty({ type: 'string', format: 'binary' })
  cover: Express.Multer.File;

  @IsUUID()
  @ApiProperty({ example: 'Shop ID', format: 'uuid' })
  shopId: string;
}
