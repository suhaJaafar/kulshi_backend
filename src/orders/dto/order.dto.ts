import { ApiProperty, PickType } from "@nestjs/swagger";
import { Order } from "../entities/order.entity";
import { FindOptionsRelations, FindOptionsSelect } from "typeorm";
import { OrderStatusDto } from "./order-status.dto";
import { UserInfoDto } from "@app/dto/user-info.dto";
import { GetShopsDto } from "@app/dto/get-shops.dto";

export class OrderDto extends PickType(Order, [
  "id",
  "totalPrice",
  "snapshot",
  "terminationReason",
  "description",
  "createdAt",
]) {
  @ApiProperty({ type: () => [OrderStatusDto], nullable: true })
  orderStatuses?: OrderStatusDto[];

  @ApiProperty({ type: "integer" })
  conversationId: number;

  @ApiProperty({ type: UserInfoDto })
  user: UserInfoDto;

  @ApiProperty({ type: GetShopsDto })
  shop: GetShopsDto;

  static get Select(): FindOptionsSelect<Order> {
    return {
      id: true,
      totalPrice: true,
      terminationReason: true,
      description: true,
      createdAt: true,
      snapshot: true as any,
      orderStatuses: OrderStatusDto.Select,
      conversation: { id: true },
      user: UserInfoDto.Select,
      shop: GetShopsDto.Select,
    };
  }

  static get Relations(): FindOptionsRelations<Order> {
    return {
      orderStatuses: OrderStatusDto.Relations,
      conversation: true,
      user: UserInfoDto.Relations,
      shop: { images: true },
    };
  }

  static fromEntity(entity: Order): OrderDto {
    return {
      id: entity.id,
      totalPrice: entity.totalPrice,
      snapshot: entity.snapshot,
      terminationReason: entity.terminationReason,
      description: entity.description,
      conversationId: entity.conversation!.id,
      orderStatuses: entity.orderStatuses?.map(OrderStatusDto.fromEntity) ?? [],
      user: UserInfoDto.fromEntity(entity.user),
      shop: GetShopsDto.fromEntity(entity.shop),
      createdAt: entity.createdAt,
    };
  }
}
