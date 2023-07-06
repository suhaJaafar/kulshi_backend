import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsNumber, IsString } from 'class-validator';

export class CreateBundleDto {
  @IsString()
  @ApiProperty({ example: 'Bundle Name' })
  name: string;

  @IsString()
  @ApiProperty({ example: 'Bundle description' })
  description: string;

  @IsNumber()
  @ApiProperty({ example: 199 })
  price: number;

  @IsNumber()
  @ApiProperty({ type: Number })
  unitId: number;

  @IsString()
  @ApiProperty({ type: String })
  shopId: string;

  @IsArray()
  @ApiProperty({ type: [Number] })
  servicesIds: number[];
}
