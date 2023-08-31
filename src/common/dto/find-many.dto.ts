import { ApiProperty } from '@nestjs/swagger';
import { Type } from '@nestjs/common';

export function findManyDto<T>(classRef: Type<T>) {
  class FindManyDto implements FindManyResponse<T> {
    @ApiProperty({ type: [classRef] })
    data: T[];

    @ApiProperty({ type: Number })
    total: number;

    @ApiProperty({ type: Number })
    limit: number;

    @ApiProperty({ type: Number })
    offset: number;

    @ApiProperty({ type: String, required: false })
    state?: string;

    @ApiProperty({ type: String, required: false })
    country?: string;
  }

  return FindManyDto;
}
