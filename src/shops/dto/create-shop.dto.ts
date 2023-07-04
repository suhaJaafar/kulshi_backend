import { IsNumber, IsString, IsUUID } from 'class-validator';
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

  @ApiProperty({ type: 'string' })
  @IsString()
  post_code: string;

  @ApiProperty({ type: 'number' })
  @IsNumber()
  phone_number: number;
}
