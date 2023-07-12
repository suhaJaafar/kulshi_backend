import { IsBoolean, IsOptional, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';

export class UpdateShopDto {
  @IsString()
  @ApiProperty()
  @IsOptional()
  name: string;

  @IsString()
  @ApiProperty()
  @IsOptional()
  bio: string;

  @IsString()
  @ApiProperty()
  @IsOptional()
  description: string;

  @IsBoolean()
  @ApiProperty()
  @Transform(({ value }): boolean | undefined => {
    try {
      const parsed = JSON.parse(value);
      if (typeof parsed === 'boolean') return parsed;
    } catch (_) {}
    return undefined;
  })
  active?: boolean;

  @IsOptional()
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
    type: 'array',
    items: { type: 'string', format: 'binary' },
    required: false,
  })
  images?: Express.Multer.File[];
}
