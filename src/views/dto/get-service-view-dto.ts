import { ApiProperty } from '@nestjs/swagger';

export class GetSserviceViewDto {
  @ApiProperty()
  total: number;
}
