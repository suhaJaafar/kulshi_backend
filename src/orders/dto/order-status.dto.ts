import { PickType } from "@nestjs/swagger";
import { OrderStatus } from "../entities/orderStatus.entity";
import { FindOptionsSelect } from "typeorm";

export class OrderStatusDto extends PickType(OrderStatus, [
  "id",
  "status",
  "updatedAt",
]) {
  static get Select(): FindOptionsSelect<OrderStatus> {
    return {
      id: true,
      status: true,
      updatedAt: true,
    };
  }

  static fromEntity(entity: OrderStatus): OrderStatusDto {
    return {
      id: entity.id,
      status: entity.status,
      updatedAt: entity.updatedAt,
    };
  }
}
