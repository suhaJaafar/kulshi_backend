import { ApiProperty } from "@nestjs/swagger";
import { IsEnum } from "class-validator";
import { OrderStatusTypes } from "src/common/enums/orders.enum";
import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from "typeorm";
import { Order } from "./order.entity";

type Relations = keyof Pick<OrderStatus, "orders">;
type PartialRelations = Partial<Pick<OrderStatus, Relations>>;

@Entity()
export class OrderStatus {
  @PrimaryGeneratedColumn()
  @ApiProperty()
  id: number;

  @Column({ type: "enum", enum: OrderStatusTypes, default: "PENDING" })
  @IsEnum(OrderStatusTypes)
  @Index()
  @ApiProperty({ enum: OrderStatusTypes, example: "PENDING" })
  status: OrderStatusTypes;

  @OneToMany(() => Order, (order) => order.orderStatus)
  @ApiProperty({ type: () => [Order], default: "PENDING" })
  orders?: Order[];

  @CreateDateColumn()
  @ApiProperty()
  createdAt: Date;

  @UpdateDateColumn()
  @ApiProperty()
  updatedAt: Date;

  static create(
    data: Omit<OrderStatus, ExcludedEntityFields | Relations> &
      PartialRelations,
  ): OrderStatus {
    const entity = new OrderStatus();
    Object.assign(entity, data);
    return entity;
  }
}
