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

  @IsString()
  @IsNotEmpty()
  @ApiProperty({
    example: 'ebf4068a-09b3-45ff-ab1a-bdf1c8de0e07',
    format: 'uuid',
  })
  shopId: string;

  @IsArray()
  @IsNotEmpty()
  @ApiProperty({ type: [Number] })
  servicesIds: number[];
}
