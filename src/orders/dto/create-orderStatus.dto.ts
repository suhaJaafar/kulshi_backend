import { ApiProperty } from "@nestjs/swagger";
import { IsEnum, IsNotEmpty, IsNumber } from "class-validator";
import { OrderStatusTypes } from "src/common/enums/orders.enum";
import { Order } from "../entities/order.entity";

export class CreateOrderStatusDto {
  @IsNotEmpty()
  @IsEnum(OrderStatusTypes)
  @ApiProperty({
    enum: OrderStatusTypes,
    default: "PENDING",
    description: "The name of the order status",
  })
  status: OrderStatusTypes;

  @IsNotEmpty()
  @IsNumber()
  @ApiProperty()
  orderId: number;
}
