import { ApiProperty } from "@nestjs/swagger";
import { IsBoolean, IsInt, IsNotEmpty, IsString } from "class-validator";
import {
  AfterLoad,
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinTable,
  ManyToMany,
  ManyToOne,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
  RelationId,
  UpdateDateColumn,
} from "typeorm";
import { Service } from "@app/entities/service.entity";
import { Shop } from "@app/entities/shop.entity";
import { Seed } from "@app/entities/seed.entity";
import { Order } from "src/orders/entities/order.entity";
import { PlatformView } from "src/views/entities/view.entity";

type Relations = keyof Pick<Bundle, "seed" | "services" | "shop" | "shopId">;
type PartialRelations = Partial<Pick<Bundle, Relations>>;

@Entity()
export class Bundle {
  @PrimaryGeneratedColumn()
  @ApiProperty()
  id: number;

  @Column()
  @Index()
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ example: "Holiday bundle" })
  name: string;

  @Column()
  @Index()
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ example: "A bundle for the holidays" })
  description: string;

  @Column()
  @IsInt()
  @ApiProperty({ example: 1e4 })
  price: number;

  @Column({ default: false })
  @IsBoolean()
  @ApiProperty({ default: false })
  active: boolean;

  @ManyToOne(() => Shop, (shop) => shop.bundles, {
    onDelete: "CASCADE",
    orphanedRowAction: "delete",
  })
  shop: Shop;

  @RelationId((bundle: Bundle) => bundle.shop)
  @ApiProperty()
  shopId: string;

  @JoinTable()
  @ManyToMany(() => Service, {
    cascade: true,
    eager: true,
  })
  @ApiProperty({ type: () => Service, isArray: true })
  services: Service[];

  @OneToOne(() => Seed, (seed) => seed.bundle, {
    cascade: true,
    nullable: true,
  })
  seed?: Seed;

  @OneToMany(() => Order, (order) => order.bundles, {
    nullable: true,
    onDelete: "CASCADE",
    orphanedRowAction: "delete",
  })
  @ApiProperty({ type: () => [Order], nullable: true })
  order?: Order[];

  @OneToMany(() => PlatformView, (view) => view.bundle, {
    cascade: true,
    nullable: true,
  })
  view?: PlatformView[];

  @CreateDateColumn()
  @ApiProperty()
  createdAt: Date;

  @UpdateDateColumn()
  @ApiProperty()
  updatedAt: Date;

  @AfterLoad()
  setDefaultValues() {
    if (!this.services) this.services = [];
  }

  static create(
    data: Omit<Bundle, ExcludedEntityFields | Relations> & PartialRelations,
  ): Bundle {
    const entity = new Bundle();
    Object.assign(entity, data);
    return entity;
  }
}
