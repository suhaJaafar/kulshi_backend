import { ApiProperty } from '@nestjs/swagger';

export class GetBundleViewDto {
  @ApiProperty()
  total: number;
}
