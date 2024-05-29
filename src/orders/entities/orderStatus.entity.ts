import { ApiProperty } from "@nestjs/swagger";
import { IsEnum, IsString, IsUUID } from "class-validator";
import { OrderStatusTypes } from "src/common/enums/orders.enum";
import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  ManyToOne,
  PrimaryGeneratedColumn,
  RelationId,
  Unique,
  UpdateDateColumn,
} from "typeorm";
import { Order } from "./order.entity";

type Relations = keyof Pick<OrderStatus, "order" | "orderId">;
type PartialRelations = Partial<Pick<OrderStatus, Relations>>;

@Unique(["status", "order"])
@Entity()
export class OrderStatus {
  @PrimaryGeneratedColumn()
  @ApiProperty({ type: "integer" })
  id: number;

  @Column({
    type: "enum",
    enum: OrderStatusTypes,
    enumName: "OrderStatusTypes",
    default: OrderStatusTypes.Pending,
  })
  @IsEnum(OrderStatusTypes)
  @Index()
  @ApiProperty({
    enum: OrderStatusTypes,
    enumName: "OrderStatusTypes",
    example: OrderStatusTypes.Pending,
  })
  status: OrderStatusTypes;

  @ManyToOne(() => Order, (order) => order.orderStatuses, {
    onDelete: "CASCADE",
  })
  order: Order;

  @RelationId((orderStatus: OrderStatus) => orderStatus.order)
  @IsString()
  @IsUUID()
  @ApiProperty({ type: String, format: "uuid" })
  orderId: string;

  @CreateDateColumn()
  @ApiProperty()
  createdAt: Date;

  @UpdateDateColumn()
  @ApiProperty()
  updatedAt: Date;

  static create(
    data: Omit<OrderStatus, ExcludedEntityFields | Relations> &
      PartialRelations &
      // Required relations
      Pick<OrderStatus, "order">,
  ): OrderStatus {
    const entity = new OrderStatus();
    Object.assign(entity, data);
    return entity;
  }
}
