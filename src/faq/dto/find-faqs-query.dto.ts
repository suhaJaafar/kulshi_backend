import { IsIn, IsNumber, IsOptional, IsString } from "class-validator";
import { ApiProperty } from "@nestjs/swagger";
import { PaginationQueryDto } from "@app/dto/pagination-query.dto";
import { findManyDto } from "@app/dto/find-many.dto";
import { Transform } from "class-transformer";
import { parseStringInt } from "@app/utils";
import { FaqDto } from "@app/dto/faq.dto";

const OrderProps: Array<keyof FaqDto> = [
  "id",
  "question",
  "answer",
  "category",
];

export class FindFaqsQueryDto extends PaginationQueryDto {
  @IsOptional()
  @IsString()
  @IsIn(OrderProps)
  @ApiProperty({ required: false, enum: OrderProps })
  orderBy?: keyof FaqDto;

  @IsOptional()
  @IsNumber()
  @Transform(parseStringInt)
  @ApiProperty({
    description: "Category ID",
    required: false,
    type: "integer",
  })
  categoryId?: number;
}
export class FindManyFaqsDto extends findManyDto<FaqDto>(FaqDto) {}
