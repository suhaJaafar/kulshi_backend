import { ApiProperty } from "@nestjs/swagger";
import { IsEnum, IsNotEmpty } from "class-validator";
import { OrderStatusTypes } from "src/common/enums/orders.enum";

export class CreateOrderStatusDto {
  @IsNotEmpty()
  @IsEnum(OrderStatusTypes)
  @ApiProperty({
    enum: OrderStatusTypes,
    default: "PENDING",
    description: "The name of the order status",
  })
  status: OrderStatusTypes;
}
