import { IsEnum, IsIn, IsOptional, IsString } from "class-validator";
import { ApiProperty } from "@nestjs/swagger";
import { PaginationQueryDto } from "@app/dto/pagination-query.dto";
import { findManyDto } from "@app/dto/find-many.dto";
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
  @IsEnum(OrderStatusTypes)
  @ApiProperty({
    required: false,
    enum: OrderStatusTypes,
    enumName: "OrderStatusTypesEnum",
  })
  status?: OrderStatusTypes = OrderStatusTypes.Pending;
}

export class FindManyOrdersDto extends findManyDto<OrderDto>(OrderDto) {}
