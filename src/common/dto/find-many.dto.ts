import { ApiProperty } from "@nestjs/swagger";
import { Type } from "@nestjs/common";

export function findManyDto<T>(classRef: Type<T>) {
  class FindManyDto implements FindManyResponse<T> {
    @ApiProperty()
    total: number;

    @ApiProperty({ nullable: true, required: false })
    limit?: number;

    @ApiProperty()
    offset: number;

    @ApiProperty({ type: [classRef] })
    data: T[];
  }

  return FindManyDto;
}
