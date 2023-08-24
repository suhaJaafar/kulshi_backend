import { ApiProperty } from '@nestjs/swagger';
import { Type } from '@nestjs/common';

export function findManyDto<T>(classRef: Type<T>) {
  class FindManyDto implements FindManyResponse<T> {
    @ApiProperty({ type: [classRef] })
    data: T[];

    @ApiProperty()
    total: number;

    @ApiProperty()
    limit: number;

    @ApiProperty()
    offset: number;
  }

  return FindManyDto;
}
