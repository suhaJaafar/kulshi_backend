import { IsNotEmpty, IsNumber, IsString, IsUUID } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateShopDto {
  @IsString()
  @ApiProperty()
  name: string;

  @IsString()
  @ApiProperty()
  bio: string;

  @IsString()
  @ApiProperty()
  description: string;

  @IsUUID('all')
  @ApiProperty({ format: 'uuid' })
  userId: string;

  @IsNotEmpty()
  @IsNumber(undefined, { each: true })
  @ApiProperty({ type: Number, isArray: true })
  categoriesIds: number[];
}
