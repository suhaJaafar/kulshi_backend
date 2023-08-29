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
  @ApiProperty({ type: 'number', isArray: true })
  categoriesIds: number[];

  @ApiProperty({ type: 'number' })
  @IsNumber()
  post_code: number;

  @ApiProperty({ type: 'number' })
  @IsNumber()
  phone_number: number;
}
