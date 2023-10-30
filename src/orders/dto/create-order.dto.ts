import { ApiProperty, PickType } from "@nestjs/swagger";
import { Order } from "../entities/order.entity";
import {
  IsArray,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsUUID,
} from "class-validator";

export class CreateOrderDto extends PickType(Order, ["status", "totalPrice"]) {
  @IsNotEmpty()
  @IsUUID()
  @ApiProperty({ type: String, format: "uuid" })
  userId: string;

  @IsArray()
  @IsInt({ each: true })
  @IsOptional()
  @ApiProperty({ type: Number, isArray: true })
  servicesIds: number[];

  @IsArray()
  @IsInt({ each: true })
  @IsOptional()
  @ApiProperty({ type: Number, isArray: true })
  bundlesIds: number[];
}
