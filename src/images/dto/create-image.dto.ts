import { IsEnum, IsOptional, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { ImageOwnerType } from '../enums';
import { Express } from 'express';

export class CreateImageDto {
  @ApiProperty({
    type: 'string',
    format: 'binary',
    description: 'File to upload',
  })
  file: Express.Multer.File;

  @ApiProperty({ type: String, description: 'Alt text', nullable: true })
  @IsString()
  @IsOptional()
  alt?: string;

  @ApiProperty({ type: () => [String], nullable: true })
  @IsString({ each: true })
  @IsOptional()
  keywords?: string[];

  @IsEnum(ImageOwnerType)
  @ApiProperty({ enum: ImageOwnerType })
  ownerType: ImageOwnerType;
}
