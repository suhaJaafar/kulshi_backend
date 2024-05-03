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
import { SnapshotInterface } from "./OrderSnapshot";
import { ChatConversationDto } from "@app/dto/chat-conversation.dto";

export class OrderDto extends PickType(Order, [
  "id",
  "totalPrice",
  "totalPriceTo",
  "statusMessage",
  "snapshot",
  "cancellationReason",
  "description",
]) {
  @ApiProperty({ type: OrderStatus, nullable: true, isArray: true,  })
  orderStatuses?: OrderStatusDto[];

  @ApiProperty({ type: ChatConversationDto })
  conversation?: ChatConversationDto;

  @ApiProperty()
  snapshot: SnapshotInterface;

  @ApiProperty({ type: UserProfileDto })
  user: UserProfileDto;

  @ApiProperty({ type: ShopInfoDto })
  shop: ShopInfoDto;

  static get Select(): FindOptionsSelect<Order> {
    return {
      id: true,
      totalPrice: true,
      totalPriceTo: true,
      statusMessage: true,
      cancellationReason: true,
      description: true,
      orderStatuses: OrderStatusDto.Select,
      conversation: ChatConversationDto.Select,
      user: UserProfileDto.Select,
      shop: ShopInfoDto.Select,
    };
  }

  static get Relations(): FindOptionsRelations<Order> {
    return {
      orderStatuses: true,
      user: true,
      shop: true,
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
      orderStatuses: entity.orderStatuses.map(OrderStatusDto.fromEntity),
      user: UserProfileDto.fromEntity(entity.user!),
      shop: ShopInfoDto.fromEntity(entity.shop!),
    };
  }
}

export class OrderAsShopDto extends OrderDto {
  @ApiProperty({ type: UserProfileDto })
  user: UserProfileDto;

  static get Select(): FindOptionsSelect<Order> {
    return {
      ...OrderDto.Select,
      user: UserProfileDto.Select,
    };
  }

  static get Relations(): FindOptionsRelations<Order> {
    return {
      user: true,
    };
  }

  static fromEntity(entity: Order): OrderAsShopDto {
    return {
      ...OrderDto.fromEntity(entity),
      user: UserProfileDto.fromEntity(entity.user!),
    };
  }
}

export class OrderAsUserDto extends OrderDto {
  @ApiProperty({ type: ShopInfoDto })
  shop: ShopInfoDto;

  static get Select(): FindOptionsSelect<Order> {
    return {
      ...OrderDto.Select,
      shop: ShopInfoDto.Select,
    };
  }

  static get Relations(): FindOptionsRelations<Order> {
    return {
      shop: true,
    };
  }

  static fromEntity(entity: Order): OrderAsUserDto {
    return {
      ...OrderDto.fromEntity(entity),
      shop: ShopInfoDto.fromEntity(entity.shop!),
    };
  }
}
