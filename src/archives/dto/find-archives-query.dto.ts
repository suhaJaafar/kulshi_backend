import { IsIn, IsOptional, IsString } from "class-validator";
import { ApiProperty } from "@nestjs/swagger";
import { Archive } from "@app/entities/archive.entity";
import { PaginationQueryDto } from "@app/dto/pagination-query.dto";
import { findManyDto } from "@app/dto/find-many.dto";

const OrderProps: Array<keyof Archive> = [
  "id",
  "name",
  "content",
  "lang",
  "slug",
  "createdAt",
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

export class FindManyArchivesDto extends findManyDto(Archive) {}
