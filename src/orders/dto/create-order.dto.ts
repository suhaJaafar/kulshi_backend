import { ApiProperty, PickType } from "@nestjs/swagger";
import { Order } from "../entities/order.entity";
import { IsNumber } from "class-validator";

export class CreateOrderDto extends PickType(Order, [
  "totalPrice",
  "totalPriceTo",
  "terminationReason",
  "description",
]) {
  @ApiProperty({ type: "integer", isArray: true })
  @IsNumber(undefined, { each: true })
  servicesIds: number[];

  @ApiProperty({ type: "integer", isArray: true })
  @IsNumber(undefined, { each: true })
  bundlesIds: number[];

  @IsNumber()
  @ApiProperty({ type: "integer" })
  conversationId: number;
}
