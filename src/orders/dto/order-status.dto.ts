import { ApiProperty, PickType } from "@nestjs/swagger";
import { OrderStatus } from "../entities/orderStatus.entity";
import { FindOptionsRelations, FindOptionsSelect } from "typeorm";
import { OrderDto } from "./order.dto";
export class OrderStatusDto extends PickType(OrderStatus, [
  "id",
  "status",
  "updatedAt",
  "orderId",
]) {
  @ApiProperty({ type: OrderDto })
  order?: OrderDto;

  static get Select(): FindOptionsSelect<OrderStatus> {
    return {
      id: true,
      status: true,
      updatedAt: true,
      order: OrderDto.Select,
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
      orderId: entity.orderId,
      order: OrderDto.fromEntity(entity.order!),

    };
  }
}
