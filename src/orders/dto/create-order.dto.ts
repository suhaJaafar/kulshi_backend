import { ApiProperty, PickType } from "@nestjs/swagger";
import { Order } from "../entities/order.entity";
import { IsNumber, IsOptional } from "class-validator";

export class CreateOrderDto extends PickType(Order, [
  "totalPrice",
  "description",
]) {
  @ApiProperty({ type: "integer", isArray: true })
  @IsNumber(undefined, { each: true })
  servicesIds: number[];

  @ApiProperty({
    type: "integer",
    isArray: true,
    nullable: true,
    required: false,
  })
  @IsNumber(undefined, { each: true })
  @IsOptional()
  bundlesIds?: number[];
}
