import { ApiProperty, PickType } from "@nestjs/swagger";
import { Order } from "../entities/order.entity";
import { FindOptionsRelations, FindOptionsSelect } from "typeorm";
import { OrderStatusDto } from "./order-status.dto";
import { ShopInfoDto } from "@app/dto/shop-info.dto";
import { ChatConversationDto } from "@app/dto/chat-conversation.dto";
import { UserInfoDto } from "@app/dto/user-info.dto";

export class OrderDto extends PickType(Order, [
  "id",
  "totalPrice",
  "totalPriceTo",
  "snapshot",
  "terminationReason",
  "description",
]) {
  @ApiProperty({ type: () => [OrderStatusDto], nullable: true })
  orderStatuses?: OrderStatusDto[];

  @ApiProperty({ type: ChatConversationDto })
  conversation?: ChatConversationDto;

  @ApiProperty({ type: UserInfoDto })
  user: UserInfoDto;

  @ApiProperty({ type: ShopInfoDto })
  shop: ShopInfoDto;

  static get Select(): FindOptionsSelect<Order> {
    return {
      id: true,
      totalPrice: true,
      totalPriceTo: true,
      terminationReason: true,
      description: true,
      snapshot: true as any,
      orderStatuses: OrderStatusDto.Select,
      conversation: ChatConversationDto.Select,
      user: UserInfoDto.Select,
      shop: ShopInfoDto.Select,
    };
  }

  static get Relations(): FindOptionsRelations<Order> {
    return {
      orderStatuses: true,
      conversation: ChatConversationDto.Relations,
      user: UserInfoDto.Relations,
      shop: ShopInfoDto.Relations,
    };
  }

  static fromEntity(entity: Order): OrderDto {
    return {
      id: entity.id,
      totalPrice: entity.totalPrice,
      totalPriceTo: entity.totalPriceTo,
      snapshot: entity.snapshot,
      terminationReason: entity.terminationReason,
      description: entity.description,
      orderStatuses: entity.orderStatuses.map(OrderStatusDto.fromEntity),
      user: UserInfoDto.fromEntity(entity.user),
      shop: ShopInfoDto.fromEntity(entity.shop),
    };
  }
}
