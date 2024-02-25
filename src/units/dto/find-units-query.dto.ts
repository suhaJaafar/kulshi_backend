import { IsIn, IsOptional, IsString } from "class-validator";
import { ApiProperty } from "@nestjs/swagger";
import { PaginationQueryDto } from "@app/dto/pagination-query.dto";
import { findManyDto } from "@app/dto/find-many.dto";
import { UnitDto } from "@app/dto/Unit.dto";

const OrderProps: Array<keyof UnitDto> = ["id", "name"];

export class FindUnitsQueryDto extends PaginationQueryDto {
  @IsOptional()
  @IsString()
  @IsIn(OrderProps)
  @ApiProperty({ required: false, enum: OrderProps })
  orderBy?: keyof UnitDto;
}
export class FindManyUnitsDto extends findManyDto<UnitDto>(UnitDto) {}
