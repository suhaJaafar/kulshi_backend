import { ApiProperty, PickType } from "@nestjs/swagger";
import { Order } from "../entities/order.entity";
import { OrderStatus } from "../entities/orderStatus.entity";
import { Shop } from "@app/entities/shop.entity";
import { User } from "@app/entities/user.entity";
import { FindOptionsRelations, FindOptionsSelect } from "typeorm";
import { OrderDto } from "./order.dto";

// export class OrderStatusDto extends PickType(OrderStatus, ["id", "status"]) {
//   @ApiProperty({ type: Order, nullable: true })
//   order?: Order;

//   static get Select(): FindOptionsSelect<OrderStatus> {
//     return {
//       id: true,
//       status: true,
//       order: { id: true },
//     };
//   }

//   static get Relations(): FindOptionsRelations<OrderStatus> {
//     return {
//       order: true,
//     };
//   }

//   static fromEntity(entity: OrderStatus): OrderStatusDto {
//     return {
//       id: entity.id,
//       status: entity.status,
//       // order: entity.order ? OrderDto.fromEntity(entity.order) : undefined,
//       // user: entity.user ? UserDto.fromEntity(entity.user) : undefined,
//       order: entity.order ? OrderDto.fromEntity(entity.order) : undefined,
//     };
//   }
// }

export class OrderStatusDto extends PickType(OrderStatus, ["id", "status"]) {
  static get Select(): FindOptionsSelect<OrderStatus> {
    return {
      id: true,
      status: true,
    };
  }

  static fromEntity(entity: OrderStatus): OrderStatusDto {
    return {
      id: entity.id,
      status: entity.status,
    };
  }
}
