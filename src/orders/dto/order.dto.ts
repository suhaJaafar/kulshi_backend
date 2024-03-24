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

export class OrderDto extends PickType(Order, [
    "id",
    "totalPrice",
    "statusMessage",
    "snapshot",
    "cancelationReason",
    
  ]) {
    @ApiProperty({ type: OrderStatus, nullable: true })
    orderStatuses?: OrderStatus[];
  
    @ApiProperty({ type: ShopInfoDto, nullable: true })
    shop?: ShopInfoDto;

    @ApiProperty({ type: ChatConversation, nullable: true })
    conversation?: ChatConversation;
  
    @ApiProperty({ type: UserProfileDto, nullable: true })
    user?: UserProfileDto;
  
    static get Select(): FindOptionsSelect<Order> {
      return {
        id: true,
        totalPrice: true,
        statusMessage: true,
        snapshot: true,
          cancelationReason: true,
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
        statusMessage: entity.statusMessage,
        snapshot: entity.snapshot,
        cancelationReason: entity.cancelationReason,
        shop: entity.shop ? ShopInfoDto.fromEntity(entity.shop) : undefined,
        user: entity.user ? UserProfileDto.fromEntity(entity.user) : undefined,

      };
    }
  }