import { ApiProperty, PickType } from "@nestjs/swagger";
import { IsEnum, IsNotEmpty, IsUUID } from "class-validator";
import { OrderStatus } from "../entities/orderStatus.entity";
export class CreateOrderStatusDto extends PickType(OrderStatus, [
  "status",
  "updatedAt",
]) {
  @IsUUID("all")
  @ApiProperty({ format: "uuid" })
  @IsNotEmpty()
  orderId: string;
}
