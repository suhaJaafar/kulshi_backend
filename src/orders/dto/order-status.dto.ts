import { ApiProperty, PickType } from "@nestjs/swagger";
import { OrderStatus } from "../entities/orderStatus.entity";
import { FindOptionsRelations, FindOptionsSelect } from "typeorm";
import { Order } from "../entities/order.entity";
import { OrderDto } from "./order.dto";
export class OrderStatusDto extends PickType(OrderStatus, [
  "id",
  "status",
  "updatedAt",
]) {
  @ApiProperty({ type: OrderDto })
  order: OrderDto;

  static get Select(): FindOptionsSelect<OrderStatus> {
    return {
      id: true,
      status: true,
      updatedAt: true,
    };
  }
  static get Relations(): FindOptionsRelations<OrderStatus> {
    return {
      order: true,
    };
  }
  static fromEntity(entity: OrderStatus): OrderStatusDto {
    return {
      id: entity.id,
      status: entity.status,
      updatedAt: entity.updatedAt,
      order: OrderDto.fromEntity(entity.order!),
    };
  }
}
