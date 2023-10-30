import { ApiProperty } from "@nestjs/swagger";
import {
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from "typeorm";
import { Seed } from "@app/entities/seed.entity";
import { User } from "@app/entities/user.entity";
import { Service } from "@app/entities/service.entity";

type Relations = keyof Pick<Order, "user" | "service" | "seed">;
type PartialRelations = Partial<Pick<Order, Relations>>;

@Entity()
export class Order {
  @PrimaryGeneratedColumn()
  @ApiProperty()
  id: number;

  @JoinColumn()
  @OneToOne(() => Service, {
    cascade: true,
    nullable: true,
    eager: true,
  })
  @ApiProperty({ type: () => Service, nullable: true })
  service?: Service;

  @ManyToOne(() => User, (user) => user.order, {
    onDelete: "CASCADE",
    orphanedRowAction: "delete",
  })
  user: User;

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
