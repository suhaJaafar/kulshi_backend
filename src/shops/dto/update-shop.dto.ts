// import { OmitType, PartialType } from '@nestjs/swagger';
// import { CreateShopDto } from './create-shop.dto';

// export class UpdateShopDto extends PartialType(
//   OmitType(CreateShopDto, ['userId']),
// ) {}

import { IsBoolean, IsOptional, IsString, IsUUID } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';

export class UpdateShopDto {
  @IsOptional()
  @IsString()
  @ApiProperty({ required: false })
  name?: string;

  @IsOptional()
  @IsString()
  @ApiProperty({ required: false })
  bio?: string;

  @IsOptional()
  @IsString()
  @ApiProperty({ required: false })
  description?: string;

  @IsBoolean()
  @IsOptional()
  @ApiProperty()
  @Transform(({ value }): boolean | undefined => {
    try {
      const parsed = JSON.parse(value);
      if (typeof parsed === 'boolean') return parsed;
    } catch (_) {}
    return undefined;
  })
  active: boolean;

  @IsOptional()
  @IsString()
  @ApiProperty({ required: false })
  approved?: Date;

  @ApiProperty({
    type: 'string',
    format: 'binary',
    nullable: true,
    required: false,
  })
  cover?: Express.Multer.File;

  @ApiProperty({
    type: 'string',
    format: 'binary',
    nullable: true,
    required: false,
    isArray: true,
  })
  images?: Express.Multer.File;

  @IsOptional()
  @IsString({ each: true })
  @ApiProperty({ required: false, isArray: true })
  services?: string;

  //   @IsOptional()
  //   @IsUUID('all')
  //   @ApiProperty({ format: 'uuid', required: false })
  //   userId?: string;
}
