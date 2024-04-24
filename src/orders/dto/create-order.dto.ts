import { ApiProperty, PickType } from "@nestjs/swagger";
import { Order } from "../entities/order.entity";
import {
  IsArray,
  IsNotEmpty,
  IsNumber,
  IsObject,
  IsUUID,
} from "class-validator";
import { CreateServiceDto } from "@app/dto/create-service.dto";
import { ServiceOrderDto } from "./service-order.dto";
import { BundleOrderDto } from "./bundle-order.dto";
import { isArray } from "lodash";

export class CreateOrderDto extends PickType(Order, [
  "totalPrice",
  "totalPriceTo",
  "cancellationReason",
  "description",
]) {
  @ApiProperty()
  @IsArray()
  services: ServiceOrderDto[];

  @ApiProperty()
  @IsArray()
  bundles: BundleOrderDto[];

  @IsNotEmpty()
  @IsNumber()
  @ApiProperty()
  conversationId: number;
}


