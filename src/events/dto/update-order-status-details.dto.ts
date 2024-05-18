import { IntersectionType, PickType } from "@nestjs/swagger";
import { Order } from "../../orders/entities/order.entity";
import { OrderStatus } from "../../orders/entities/orderStatus.entity";

export class UpdateOrderStatusDetailsDto extends IntersectionType(
  PickType(Order, ["terminationReason"]),
  PickType(OrderStatus, ["orderId"]),
) {}

export class UpdateOrderStatusDto extends IntersectionType(
  UpdateOrderStatusDetailsDto,
  PickType(OrderStatus, ["status"]),
) {}
