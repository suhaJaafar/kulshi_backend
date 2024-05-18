import { PickType } from "@nestjs/swagger";
import { Order } from "../entities/order.entity";

export class OrderTerminationDto extends PickType(Order, [
  "terminationReason",
]) {}
