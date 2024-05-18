import { ChatConversation } from "@app/entities/chat-conversation.entity";
import { ChatMessage } from "@app/entities/chat-message.entity";
import { Shop } from "@app/entities/shop.entity";
import { User } from "@app/entities/user.entity";
import { ApiProperty } from "@nestjs/swagger";
import { IsNumber, IsOptional, IsString, Min } from "class-validator";
import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from "typeorm";
import { OrderSnapshotDto } from "../dto/order-snapshot.dto";
import { OrderStatus } from "./orderStatus.entity";

type Relations = keyof Pick<
  Order,
  "user" | "shop" | "orderStatuses" | "conversation"
>;
type PartialRelations = Partial<Pick<Order, Relations>>;

@Entity()
export class Order {
  @PrimaryGeneratedColumn("uuid")
  @ApiProperty({ format: "uuid" })
  id: string;

  @Column()
  @IsNumber()
  @Min(1)
  @ApiProperty({ type: "integer" })
  totalPrice: number;

  @Column({ nullable: true })
  @IsNumber()
  @Min(1)
  @IsOptional()
  @ApiProperty({ type: "integer", nullable: true })
  totalPriceTo?: number;

  @OneToMany(() => OrderStatus, (orderStatus) => orderStatus.order, {
    cascade: true,
  })
  @ApiProperty({ type: OrderStatus, isArray: true })
  orderStatuses: OrderStatus[];

  @Column({ nullable: true })
  @IsString()
  @IsOptional()
  @ApiProperty({ nullable: true })
  terminationReason?: string;

  @Column({ nullable: true })
  @IsString()
  @IsOptional()
  @ApiProperty({ nullable: true })
  description?: string;

  @Column({ type: "jsonb" })
  @ApiProperty({ type: OrderSnapshotDto })
  snapshot: OrderSnapshotDto;

  @ManyToOne(() => Shop, (shop) => shop.orders, {
    cascade: true,
    onDelete: "SET NULL",
  })
  shop: Shop;

  @ManyToOne(() => User, (user) => user.orders, {
    cascade: true,
    onDelete: "SET NULL",
  })
  @ApiProperty({ type: () => User })
  user: User;

  @OneToOne(() => ChatMessage, (message) => message.order, {
    cascade: true,
    nullable: true,
  })
  message?: ChatMessage;

  @ManyToOne(() => ChatConversation, (conversation) => conversation.orders, {
    nullable: true,
  })
  conversation?: ChatConversation;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  @ApiProperty()
  updatedAt: Date;

  static create(
    data: Omit<Order, ExcludedEntityFields | Relations> & PartialRelations,
  ): Order {
    const entity = new Order();
    Object.assign(entity, data);
    return entity;
  }
}
