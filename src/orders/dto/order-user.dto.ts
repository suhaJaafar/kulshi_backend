import { ApiProperty, PickType } from "@nestjs/swagger";
import { Order } from "../entities/order.entity";
import { IsArray, IsNotEmpty, IsNumber } from "class-validator";
import { ServiceOrderDto } from "./service-order.dto";
import { BundleOrderDto } from "./bundle-order.dto";
import { ShopInfoDto } from "@app/dto/shop-info.dto";

export class CreateOrderDto extends PickType(Order, [
    "totalPrice",
    "totalPriceTo",
    "cancellationReason",
    "description",
    "orderStatuses",
    "message",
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

    @ApiProperty({ type: ShopInfoDto })
    @IsNotEmpty()
    shop: ShopInfoDto;
  }
  
  