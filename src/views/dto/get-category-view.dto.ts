import { ApiProperty } from '@nestjs/swagger';

export class GetCategoryViewDto {
  @ApiProperty()
  total: number;
}
