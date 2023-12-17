import { ApiProperty } from "@nestjs/swagger";
import {
  Column,
  CreateDateColumn,
  Entity,
  JoinTable,
  ManyToOne,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from "typeorm";
import { Seed } from "@app/entities/seed.entity";
import { User } from "@app/entities/user.entity";
import { IsNotEmpty, IsNumber, IsOptional } from "class-validator";
import { Shop } from "@app/entities/shop.entity";
import { OrderStatus } from "./orderStatus.entity";

type Relations = keyof Pick<Order, "user" | "seed" | "shop" | "orderStatus">;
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

  @ManyToOne(() => OrderStatus, (orderStatus) => orderStatus.orders, {
    cascade: true,
    onDelete: "SET NULL",
  })
  orderStatus: OrderStatus;

  @Column({ default: "null" })
  @ApiProperty({ default: "null" })
  @IsOptional()
  statusMessage?: string;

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

// TO DO LIST

// endpoints (every one will be have separte endpoint for it )

// do new method to sent message cancelation , will use it any where

// dto for update status message dto its always required

// we have endpoint to update status , and other endpoint to update status message , if the user decide to send message we will use the second endpint for the mess.

// orderStatus its will save every single change in the status in new row (to be able to discover specific time for every single status )

// so in one quiry we will fetch analitics and the avarage bettween where this shop accepte the order and complte it , so we will know any shop its active and complete the order realy fast .

// when the order statu its table its updated, fetch relation status related with this  order by last status

// forbeddin exeption error if the shop want to change status or order he dosent own it .

// dull moment
