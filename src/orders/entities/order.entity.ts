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
  UpdateDateColumn,
} from "typeorm";
import { Seed } from "@app/entities/seed.entity";
import { User } from "@app/entities/user.entity";
import { IsNotEmpty, IsNumber, IsOptional } from "class-validator";
import { Shop } from "@app/entities/shop.entity";
import { OrderStatus } from "./orderStatus.entity";
import { ChatConversation } from "@app/entities/chat-conversation.entity";
import { ChatMessage } from "@app/entities/chat-message.entity";

type Relations = keyof Pick<Order, "user" | "seed" | "shop" | "orderStatuses">;
type PartialRelations = Partial<Pick<Order, Relations>>;

@Entity()
export class Order {
  @PrimaryGeneratedColumn()
  @ApiProperty()
  id: number;

  @Column()
  @IsNumber()
  @IsNotEmpty()
  @ApiProperty({ example: 15000 })
  totalPrice: number;

  @OneToMany(() => OrderStatus, (orderStatus) => orderStatus.order)
  @ApiProperty({ type: () => [OrderStatus], default: "PENDING" })
  orderStatuses: OrderStatus[];

  @Column({ default: "null" })
  @ApiProperty({ default: "null" })
  @IsOptional()
  statusMessage?: string;

  @Column()
  cancelationReason: string;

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

  @Column({ type: "jsonb", nullable: true })
  snapshot?: any;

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

  @CreateDateColumn()
  @ApiProperty()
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
