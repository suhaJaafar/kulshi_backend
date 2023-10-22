import { ApiProperty } from "@nestjs/swagger";
import { Transform } from "class-transformer";
import { IsBoolean, IsIn, IsOptional, IsString } from "class-validator";
import { Service } from "@app/entities/service.entity";
import { PaginationQueryDto } from "@app/dto/pagination-query.dto";
import { findManyDto } from "@app/dto/find-many.dto";
import { parseStringBoolean } from "@app/utils";

const OrderProps: Array<keyof Service> = [
  "id",
  "name",
  "summary",
  "description",
  "active",
  "price",
  "createdAt",
  "updatedAt",
];

export class FindServicesQueryDto extends PaginationQueryDto {
  @IsOptional()
  @IsString()
  @IsIn(OrderProps)
  @ApiProperty({ required: false, enum: OrderProps })
  orderBy?: keyof Service;

  @Transform(parseStringBoolean)
  @IsOptional()
  @IsBoolean()
  @ApiProperty({ required: false })
  active?: boolean;
}

export class FindManyServicesDto extends findManyDto<Service>(Service) {}
