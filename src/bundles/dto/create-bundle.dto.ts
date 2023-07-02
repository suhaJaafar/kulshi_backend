import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, IsString } from 'class-validator';

export class CreateBundleDto {
  @IsString()
  @ApiProperty({ example: 'Bundle Name' })
  name: string;

  @IsString()
  @ApiProperty({ example: 'Bundle content' })
  content: string;

  @IsNumber()
  @ApiProperty({ example: 'Shop price' })
  price: number;

  @IsNumber()
  @ApiProperty({ type: Number })
  unitId: number;

  @IsNumber()
  @ApiProperty({ type: Number })
  shopId: number;

  @IsNumber()
  @ApiProperty({ type: [Number] })
  serviceIds: number[];
}
