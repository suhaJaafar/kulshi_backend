import { ApiProperty, PickType } from "@nestjs/swagger";
import { Order } from "../entities/order.entity";
import { IsNumber } from "class-validator";

export class CreateOrderDto extends PickType(Order, [
  "totalPrice",
  "totalPriceTo",
  "cancellationReason",
  "description",
]) {
  @ApiProperty()
  @IsNumber(undefined, { each: true })
  servicesIds: number[];

  @ApiProperty()
  @IsNumber(undefined, { each: true })
  bundlesIds: number[];

  @IsNumber()
  @ApiProperty()
  conversationId: number;
}
