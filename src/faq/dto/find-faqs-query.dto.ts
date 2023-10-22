import { IsIn, IsOptional, IsString } from "class-validator";
import { Faq } from "../entities/faq.entity";
import { ApiProperty } from "@nestjs/swagger";
import { PaginationQueryDto } from "src/common/dto/pagination-query.dto/pagination-query.dto";
import { findManyDto } from "src/common/dto/find-many.dto";

const OrderProps: Array<keyof Faq> = [
  "id",
  "question",
  "answer",
  "category",
  "createdAt",
  "updatedAt",
];

export class FindFaqsQueryDto extends PaginationQueryDto {
  @IsOptional()
  @IsString()
  @IsIn(OrderProps)
  @ApiProperty({ required: false, enum: OrderProps })
  orderBy?: keyof Faq;
}
export class FindManyFaqsDto extends findManyDto<Faq>(Faq) {}
