import { ApiProperty, PickType } from "@nestjs/swagger";
import { Order } from "../entities/order.entity";
import { OrderStatus } from "../entities/orderStatus.entity";
import { Shop } from "@app/entities/shop.entity";
import { User } from "@app/entities/user.entity";
import { FindOptionsRelations, FindOptionsSelect } from "typeorm";
import { OrderStatusDto } from "./order-status.dto";
import { ChatConversation } from "@app/entities/chat-conversation.entity";
import { ShopInfoDto } from "@app/dto/shop-info.dto";
import { UserProfileDto } from "@app/dto/user-profile.dto";
import { OrderSnapshot } from "./OrderSnapshot";

export class OrderDto extends PickType(Order, [
  "id",
  "totalPrice",
  "totalPriceTo",
  "statusMessage",
  "snapshot",
  "cancellationReason",
  "description",
]) {
  @ApiProperty({ type: OrderStatus, nullable: true })
  orderStatuses?: OrderStatus[];

  @ApiProperty({ type: ShopInfoDto })
  shop?: ShopInfoDto;

  @ApiProperty({ type: ChatConversation })
  conversation?: ChatConversation;

  @ApiProperty({ type: UserProfileDto })
  user?: UserProfileDto;

  @ApiProperty({ type: OrderSnapshot })
  snapshot: OrderSnapshot;

  static get Select(): FindOptionsSelect<Order> {
    return {
      id: true,
      totalPrice: true,
      totalPriceTo: true,
      statusMessage: true,
      cancellationReason: true,
      description: true,
      shop: ShopInfoDto.Select,
    };
  }

  static get Relations(): FindOptionsRelations<Order> {
    return {
      shop: true,
      user: true,
      orderStatuses: true,
    };
  }

  static fromEntity(entity: Order): OrderDto {
    return {
      id: entity.id,
      totalPrice: entity.totalPrice,
      totalPriceTo: entity.totalPriceTo,
      statusMessage: entity.statusMessage,
      snapshot: entity.snapshot,
      cancellationReason: entity.cancellationReason,
      description: entity.description,
      shop: entity.shop ? ShopInfoDto.fromEntity(entity.shop) : undefined,
      user: entity.user ? UserProfileDto.fromEntity(entity.user) : undefined,
      // conversation: entity.user ? ChatConversationDto.fromEntity(entity.user) : undefined,
    };
  }
}
