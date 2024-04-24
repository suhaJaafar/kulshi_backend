import { ApiProperty, PickType } from "@nestjs/swagger";
import { Order } from "../entities/order.entity";
import { IsArray, IsNotEmpty, IsNumber } from "class-validator";
import { ServiceOrderDto } from "./service-order.dto";
import { BundleOrderDto } from "./bundle-order.dto";
import { ShopInfoDto } from "@app/dto/shop-info.dto";
import { UserProfileDto } from "@app/dto/user-profile.dto";

export class CreateOrderDto extends PickType(Order, [
    "totalPrice",
    "totalPriceTo",
    "cancellationReason",
    "description",
    "message",
    "orderStatuses",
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

    @IsNotEmpty()
    @ApiProperty({ type: UserProfileDto })
    user: UserProfileDto;
  

  }