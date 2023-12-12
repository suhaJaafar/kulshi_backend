import { ApiProperty } from "@nestjs/swagger";
import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinTable,
  ManyToOne,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from "typeorm";
import { Seed } from "@app/entities/seed.entity";
import { User } from "@app/entities/user.entity";
import { OrderStatus } from "src/common/enums/orders.enum";
import { IsEnum, IsNotEmpty, IsNumber } from "class-validator";
import { Shop } from "@app/entities/shop.entity";

type Relations = keyof Pick<Order, "user" | "seed" | "shop">;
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

  @Column({ type: "enum", enum: OrderStatus })
  @IsEnum(OrderStatus)
  @Index()
  @ApiProperty({ enum: OrderStatus, example: "PENDING" })
  status: OrderStatus;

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
