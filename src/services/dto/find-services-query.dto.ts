import { ApiProperty } from "@nestjs/swagger";
import { Transform } from "class-transformer";
import { IsBoolean, IsIn, IsOptional, IsString } from "class-validator";
import { PaginationQueryDto } from "@app/dto/pagination-query.dto";
import { findManyDto } from "@app/dto/find-many.dto";
import { parseStringBoolean } from "@app/utils";
import { ServiceDto } from "@app/dto/service.dto";

const OrderProps: Array<keyof ServiceDto> = [
  "id",
  "name",
  "summary",
  "active",
  "price",
];

export class FindServicesQueryDto extends PaginationQueryDto {
  @IsOptional()
  @IsString()
  @IsIn(OrderProps)
  @ApiProperty({ required: false, enum: OrderProps })
  orderBy?: keyof ServiceDto;

  @Transform(parseStringBoolean)
  @IsOptional()
  @IsBoolean()
  @ApiProperty({ required: false })
  active?: boolean;
}

export class FindManyServicesDto extends findManyDto<ServiceDto>(ServiceDto) {}
