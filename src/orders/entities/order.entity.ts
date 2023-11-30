import { ApiProperty } from "@nestjs/swagger";
import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  JoinTable,
  ManyToMany,
  ManyToOne,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from "typeorm";
import { Seed } from "@app/entities/seed.entity";
import { User } from "@app/entities/user.entity";
import { Service } from "@app/entities/service.entity";
import { Bundle } from "@app/entities/bundle.entity";
import { OrderStatus } from "src/common/enums/orders.enum";
import { IsEnum, IsNotEmpty, IsNumber, IsOptional } from "class-validator";

type Relations = keyof Pick<Order, "users" | "services" | "bundles" | "seed">;
type PartialRelations = Partial<Pick<Order, Relations>>;

@Entity()
export class Order {
  @PrimaryGeneratedColumn()
  @ApiProperty()
  id: number;

  @Column()
  @IsNumber()
  @IsOptional()
  @ApiProperty({ example: 1000 })
  servicePrice: number;

  @Column()
  @IsNumber()
  @IsOptional()
  @ApiProperty({ example: 5000 })
  bundlePrice: number;

  @Column()
  @IsNumber()
  @IsNotEmpty()
  @ApiProperty({ example: 15000 })
  totalPrice: number;

  @Column({ type: "enum", enum: OrderStatus })
  @IsEnum(OrderStatus)
  @ApiProperty({ enum: OrderStatus, example: "PENDING" })
  status: OrderStatus;

  @JoinTable()
  @ManyToMany(() => Service, {
    cascade: true,
    nullable: true,
    eager: true,
  })
  @ApiProperty({ type: () => Service, isArray: true, nullable: true })
  services?: Service[];

  @JoinTable()
  @ManyToMany(() => Bundle, {
    cascade: true,
    nullable: true,
    eager: true,
  })
  @ApiProperty({ type: () => Bundle, isArray: true, nullable: true })
  bundles?: Bundle[];

  @JoinTable()
  @ManyToMany(() => User, {
    cascade: true,
    eager: true,
  })
  @ApiProperty({ type: () => User, isArray: true })
  users: User[];

  @Column({ type: 'jsonb', nullable: true })
  snapshotDetails?: any;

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
