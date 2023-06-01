import { IsEnum } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { ImageOwnerType } from '../enums';
import { Express } from 'express';

export class CreateImageDto {
  @ApiProperty({ type: File })
  file: Express.Multer.File;

  @IsEnum(ImageOwnerType)
  @ApiProperty({ enum: ImageOwnerType })
  ownerType: ImageOwnerType;
}
