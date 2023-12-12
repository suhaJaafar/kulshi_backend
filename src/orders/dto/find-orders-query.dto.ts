import { IsEnum, IsIn, IsOptional, IsString } from "class-validator";
import { ApiProperty } from "@nestjs/swagger";
import { PaginationQueryDto } from "@app/dto/pagination-query.dto";
import { findManyDto } from "@app/dto/find-many.dto";
import { Order } from "../entities/order.entity";
import { OrderStatus } from "src/common/enums/orders.enum";

const OrderProps: Array<keyof Order> = [
  "id",
  "totalPrice",
  "createdAt",
  "updatedAt",
];

export class FindOrdersQueryDto extends PaginationQueryDto {
  @IsOptional()
  @IsString()
  @IsIn(OrderProps)
  @ApiProperty({ required: false, enum: OrderProps })
  orderBy?: keyof Order;

  @IsOptional()
  @IsEnum(OrderStatus)
  @ApiProperty({ required: false, enum: OrderStatus, example: "PENDING" })
  status?: OrderStatus = OrderStatus.Pending;
}

export class FindManyOrdersDto extends findManyDto<Order>(Order) {}
