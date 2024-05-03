import { ApiProperty } from "@nestjs/swagger";
import {
  Column,
  CreateDateColumn,
  Entity,
  JoinTable,
  ManyToOne,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
  Unique,
  UpdateDateColumn,
} from "typeorm";
import { Seed } from "@app/entities/seed.entity";
import { User } from "@app/entities/user.entity";
import { IsNotEmpty, IsNumber, IsOptional, Min } from "class-validator";
import { Shop } from "@app/entities/shop.entity";
import { OrderStatus } from "./orderStatus.entity";
import { ChatConversation } from "@app/entities/chat-conversation.entity";
import { ChatMessage } from "@app/entities/chat-message.entity";
import { SnapshotInterface } from "../dto/OrderSnapshot";

type Relations = keyof Pick<Order, "user" | "seed" | "shop" | "orderStatuses" | "conversation">;
type PartialRelations = Partial<Pick<Order, Relations>>;

@Entity()
export class Order {
  @PrimaryGeneratedColumn("uuid")
  @ApiProperty({ format: "uuid" })
  id: string;

  @Column()
  @IsNumber()
  @Min(1)
  @ApiProperty({ example: 15000 })
  totalPrice: number;

  @Column()
  @IsNumber()
  @Min(1)
  @ApiProperty({ example: 15000 })
  totalPriceTo: number;

  @OneToMany(() => OrderStatus, (orderStatus) => orderStatus.order)
  @ApiProperty({ type: () => [OrderStatus], default: "PENDING" })
  orderStatuses: OrderStatus[];

  @Column()
  @ApiProperty()
  @IsOptional()
  statusMessage: string;

  @Column()
  cancellationReason: string;

  @Column({ nullable: true })
  @ApiProperty({ nullable: true })
  @IsOptional()
  description: string;

  @ManyToOne(() => Shop, (shop) => shop.orders, {
    cascade: true,
    onDelete: "SET NULL",
  })
  shop: Shop;

  @JoinTable()
  @ManyToOne(() => User, {
    cascade: true,
    onDelete: "SET NULL",
  })
  @ApiProperty({ type: () => User })
  user: User;

  @Column({ type: "jsonb" })
  snapshot: SnapshotInterface;

  @OneToOne(() => Seed, (seed) => seed.order, {
    cascade: true,
    nullable: true,
  })
  seed?: Seed;

  @OneToOne(() => ChatMessage, (message) => message.order, {
    cascade: true,
    nullable: true,
  })
  message?: ChatMessage;

  @OneToOne(() => ChatConversation, (conversation) => conversation.order, {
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
