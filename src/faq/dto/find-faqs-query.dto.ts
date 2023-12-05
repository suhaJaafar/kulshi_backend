import { IsIn, IsNumber, IsOptional, IsString } from "class-validator";
import { Faq } from "@app/entities/faq.entity";
import { ApiProperty } from "@nestjs/swagger";
import { PaginationQueryDto } from "@app/dto/pagination-query.dto";
import { findManyDto } from "@app/dto/find-many.dto";
import { Transform } from "class-transformer";
import { parseStringInt } from "@app/utils";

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
  @IsNumber()
  @Transform(parseStringInt)
  @ApiProperty({
    description: "Category ID",
    required: false,
  })
  categoryId?: number;
}
export class FindManyFaqsDto extends findManyDto<Faq>(Faq) {}
