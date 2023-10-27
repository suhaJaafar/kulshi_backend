import { IsIn, IsOptional, IsString } from "class-validator";
import { ApiProperty } from "@nestjs/swagger";
import { PaginationQueryDto } from "@app/dto/pagination-query.dto";
import { KulUnit } from "@app/entities/unit.entity";
import { findManyDto } from "@app/dto/find-many.dto";

const OrderProps: Array<keyof KulUnit> = [
  "id",
  "name",
  "createdAt",
  "updatedAt",
];

export class FindUnitsQueryDto extends PaginationQueryDto {
  @IsOptional()
  @IsString()
  @IsIn(OrderProps)
  @ApiProperty({ required: false, enum: OrderProps })
  orderBy?: keyof KulUnit;
}
export class FindManyUnitsDto extends findManyDto<KulUnit>(KulUnit) {}
