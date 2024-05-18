import { findManyDto } from "@app/dto/find-many.dto";
import { PaginationQueryDto } from "@app/dto/pagination-query.dto";
import { ApiProperty } from "@nestjs/swagger";
import { Transform } from "class-transformer";
import { IsEnum, IsIn, IsOptional, IsString } from "class-validator";
import { OrderStatusTypes } from "src/common/enums/orders.enum";
import { OrderDto } from "./order.dto";

const OrderProps: Array<keyof OrderDto> = ["id", "totalPrice"];

export class FindOrdersQueryDto extends PaginationQueryDto {
  @IsOptional()
  @IsString()
  @IsIn(OrderProps)
  @ApiProperty({
    required: false,
    enum: OrderProps,
    enumName: "OrderPropsEnum",
  })
  orderBy?: keyof OrderDto;

  @IsOptional()
  @IsEnum(OrderStatusTypes, { each: true })
  @ApiProperty({
    required: false,
    enum: OrderStatusTypes,
    enumName: "OrderStatusTypesEnum",
    isArray: true,
  })
  @Transform(({ value }) => (Array.isArray(value) ? value : [value]))
  statuses?: OrderStatusTypes[] = [OrderStatusTypes.Pending];
}

export class FindManyOrdersDto extends findManyDto<OrderDto>(OrderDto) {}
