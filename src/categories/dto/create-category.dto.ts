import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, IsOptional, IsString } from 'class-validator';

export class CreateCategoryDto {
  @ApiProperty()
  @IsString()
  name: string;

  @ApiProperty()
  @IsString()
  description: string;

  @ApiProperty()
  @IsNumber()
  imageId: number;

  @ApiProperty({ nullable: true })
  @IsString({ each: true })
  @IsOptional()
  keywords?: string[];
}
