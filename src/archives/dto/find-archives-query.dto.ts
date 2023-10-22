import { Archive } from "../entities/archive.entity";
import { ApiProperty } from "@nestjs/swagger";
import { PaginationQueryDto } from "../../common/dto/pagination-query.dto/pagination-query.dto";
import { IsIn, IsOptional, IsString } from "class-validator";
import { findManyDto } from "../../common/dto/find-many.dto";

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
