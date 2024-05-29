import { PickType } from "@nestjs/swagger";
import { OrderStatus } from "../entities/orderStatus.entity";
import { FindOptionsRelations, FindOptionsSelect } from "typeorm";

export class OrderStatusDto extends PickType(OrderStatus, [
  "id",
  "status",
  "updatedAt",
  "orderId",
]) {
  static get Select(): FindOptionsSelect<OrderStatus> {
    return {
      id: true,
      status: true,
      updatedAt: true,
      order: { id: true },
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
      orderId: entity.order?.id ?? entity.orderId,
    };
  }
}
