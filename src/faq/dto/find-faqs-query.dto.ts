import { IsIn, IsOptional, IsString } from "class-validator";
import { Faq } from "@app/entities/faq.entity";
import { ApiProperty } from "@nestjs/swagger";
import { PaginationQueryDto } from "@app/dto/pagination-query.dto";
import { findManyDto } from "@app/dto/find-many.dto";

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

  @IsOptional()
  @IsString()
  @ApiProperty({ required: false })
  categoryIds?: string[];
}
export class FindManyFaqsDto extends findManyDto<Faq>(Faq) {}
