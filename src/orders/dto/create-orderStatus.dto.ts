import { PickType } from "@nestjs/swagger";
import { OrderStatus } from "../entities/orderStatus.entity";

export class CreateOrderStatusDto extends PickType(OrderStatus, [
  "status",
  "orderId",
]) {}
