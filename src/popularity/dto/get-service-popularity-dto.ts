import { ApiProperty } from '@nestjs/swagger';

export class GetSservicePopularityDto {
  @ApiProperty()
  total: number;
}
