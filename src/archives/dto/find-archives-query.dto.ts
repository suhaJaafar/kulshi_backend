import { IsIn, IsOptional, IsString } from "class-validator";
import { ApiProperty } from "@nestjs/swagger";
import { PaginationQueryDto } from "@app/dto/pagination-query.dto";
import { findManyDto } from "@app/dto/find-many.dto";
import { GetArchivesDto } from "@app/dto/get-archives.dto";

const OrderProps: Array<keyof GetArchivesDto> = [
  "id",
  "name",
  "lang",
  "slug",
  "updatedAt",
];

export class FindArchivesQueryDto extends PaginationQueryDto {
  @IsOptional()
  @IsString()
  @IsIn(OrderProps)
  @ApiProperty({
    required: false,
    enum: OrderProps,
    enumName: "ArchiveOrderFieldEnum",
  })
  orderBy?: (typeof OrderProps)[number];
}

export class FindManyArchivesDto extends findManyDto(GetArchivesDto) {}
