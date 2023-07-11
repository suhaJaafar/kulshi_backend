import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsNotEmpty, IsNumber, IsString } from 'class-validator';

export class CreateBundleDto {
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ example: 'Bundle Name' })
  name: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ example: 'Bundle description' })
  description: string;

  @IsNumber()
  @IsNotEmpty()
  @ApiProperty({ example: 199 })
  price: number;

  @IsNumber()
  @IsNotEmpty()
  @ApiProperty({ type: Number })
  unitId: number;

  @IsArray()
  @IsNotEmpty()
  @ApiProperty({ type: [Number] })
  servicesIds: number[];
}
