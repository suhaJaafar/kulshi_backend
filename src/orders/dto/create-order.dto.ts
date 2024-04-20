import { ApiProperty, PickType } from "@nestjs/swagger";
import { Order } from "../entities/order.entity";
import {
  IsArray,
  IsNotEmpty,
  IsNumber,
  IsObject,
  IsUUID,
} from "class-validator";

export class CreateOrderDto extends PickType(Order, [
  "totalPrice",
  "cancelationReason",
]) {
  @IsNotEmpty()
  @IsUUID("all")
  @ApiProperty({ format: "uuid" })
  shopId: string;

  @IsArray()
  @IsObject({ each: true })
  @ApiProperty({
    type: [{ serviceId: Number, quantity: Number }],
    isArray: true,
    example: [{ serviceId: 1, quantity: 2 }],
  })
  services: { serviceId: number; quantity: number }[];

  @IsArray()
  @IsObject({ each: true })
  @ApiProperty({
    type: [{ bundleId: Number, quantity: Number }],
    isArray: true,
    example: [{ bundleId: 1, quantity: 1 }],
  })
  bundles: { bundleId: number; quantity: number }[];

  @IsNotEmpty()
  @IsNumber()
  @ApiProperty()
  conversationId: number;
}
