import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsNumber, IsUUID } from 'class-validator';

export class CreateShopPopularityDto {
  @IsNumber()
  @IsNotEmpty()
  @ApiProperty({ example: 1 })
  viewsWeekly?: number;

  @IsNumber()
  @IsNotEmpty()
  @ApiProperty({ type: Number, example: 1 })
  viewsTotal?: number;

  @IsUUID()
  @IsNotEmpty()
  @ApiProperty({
    example: 'ebf4068a-09b3-45ff-ab1a-bdf1c8de0e07',
    format: 'uuid',
  })
  shopId: string;
}
