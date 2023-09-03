import {
  IsBoolean,
  IsDateString,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';
import { ApiProperty, PartialType } from '@nestjs/swagger';
import { Transform } from 'class-transformer';

export class UpdateShopDto {
  @IsString()
  @IsOptional()
  @ApiProperty({ nullable: true, required: false })
  name?: string;

  @IsString()
  @ApiProperty()
  @IsOptional()
  @ApiProperty({ nullable: true, required: false })
  bio?: string;

  @IsString()
  @ApiProperty()
  @IsOptional()
  @ApiProperty({ nullable: true, required: false })
  description?: string;

  @IsOptional()
  @IsBoolean()
  @ApiProperty({ nullable: true, required: false })
  @Transform(({ value }): boolean | undefined => {
    try {
      const parsed = JSON.parse(value);
      if (typeof parsed === 'boolean') return parsed;
    } catch (_) {}
    return undefined;
  })
  active?: boolean;

  @Transform(({ value }): number => {
    if (typeof value === 'string') return parseInt(value);
    return value;
  })
  @IsOptional()
  @IsNumber()
  @ApiProperty({ nullable: true, required: false })
  coverId?: number;

  @ApiProperty({
    type: 'array',
    items: { type: 'string', format: 'binary' },
    required: false,
    nullable: true,
  })
  images?: Express.Multer.File[];
}

export class UpdateShopDtoAsAdmin extends PartialType(UpdateShopDto) {
  @IsOptional()
  @IsDateString()
  @ApiProperty({ nullable: true, required: false })
  approved?: Date;
}
