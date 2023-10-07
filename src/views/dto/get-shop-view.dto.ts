import { ApiProperty } from '@nestjs/swagger';

export class GetShopViewDto {
  @ApiProperty()
  total: number;
}
