import { ApiProperty } from '@nestjs/swagger';
import {
  IsBoolean,
  IsNotEmpty,
  IsNumber,
  IsString,
  IsUUID,
} from 'class-validator';
import { Transform } from 'class-transformer';

export class CreateServiceDto {
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ example: 'Service Name' })
  name: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ example: 'Short summary' })
  summary: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ example: 'Text content (Supports Markdown)' })
  description: string;

  @Transform(({ value }): number => parseInt(value))
  @IsNumber()
  @IsNotEmpty()
  @ApiProperty({ example: 199 })
  cost: number;

  @IsBoolean()
  @IsNotEmpty()
  @ApiProperty()
  @Transform(({ value }): boolean | undefined => {
    try {
      const parsed = JSON.parse(value);
      if (typeof parsed === 'boolean') return parsed;
    } catch (_) {}
    return undefined;
  })
  available: boolean;

  @Transform(({ value }): number => parseInt(value))
  @IsNumber()
  @ApiProperty({ type: Number, example: 1 })
  unitId: number;

  @Transform(({ value }): number => parseInt(value))
  @IsNumber()
  @IsNotEmpty()
  @ApiProperty({ type: Number, example: 1 })
  categoryId: number;

  @ApiProperty({
    type: 'string',
    format: 'binary',
    nullable: true,
    required: false,
  })
  cover?: Express.Multer.File;

  @IsUUID()
  @IsNotEmpty()
  @ApiProperty({
    example: 'ebf4068a-09b3-45ff-ab1a-bdf1c8de0e07',
    format: 'uuid',
  })
  shopId: string;
}
