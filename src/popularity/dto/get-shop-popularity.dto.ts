import { ApiProperty } from '@nestjs/swagger';

export class GetShopPopularityDto {
  @ApiProperty()
  total: number;
}
