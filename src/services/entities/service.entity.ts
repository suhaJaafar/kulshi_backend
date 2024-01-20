import { ApiProperty } from "@nestjs/swagger";
import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
  RelationId,
  UpdateDateColumn,
} from "typeorm";
import {
  IsBoolean,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsPositive,
  IsString,
  ValidateIf,
} from "class-validator";
import { Transform } from "class-transformer";
import { KulUnit } from "@app/entities/unit.entity";
import { KulImage } from "@app/entities/kul-image.entity";
import { Shop } from "@app/entities/shop.entity";
import { Category } from "@app/entities/category.entity";
import { Seed } from "@app/entities/seed.entity";
import { parseStringBoolean, parseStringInt } from "@app/utils";
import { PlatformView } from "src/views/entities/view.entity";

type Relations = keyof Pick<
  Service,
  "shop" | "unit" | "category" | "seed" | "cover" | "shopId"
>;
type PartialRelations = Partial<Pick<Service, Relations>>;

@Entity()
export class Service {
  @PrimaryGeneratedColumn()
  @ApiProperty()
  id: number;

  @Column()
  @Index()
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ example: "Service Name" })
  name: string;

  @Column()
  @Index()
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ example: "Short summary" })
  summary: string;

  @Column()
  @Index()
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ example: "Text content (Supports Markdown)" })
  description: string;

  @Transform(parseStringInt)
  @Column()
  @IsInt()
  @IsPositive()
  @ApiProperty({ example: 1e4, description: "Cost Of Service" })
  price: number;

  @Transform(parseStringInt)
  @ValidateIf((_, value) => value !== null)
  @Column({ nullable: true })
  @IsInt()
  @IsPositive()
  @IsOptional()
  @ApiProperty({
    nullable: true,
    required: false,
    example: 2e4,
    description: "Cost range to",
  })
  priceTo?: number;

  @Transform(parseStringBoolean)
  @Column({ default: false })
  @IsBoolean()
  @ApiProperty({ default: false })
  active: boolean;

  @JoinColumn()
  @ManyToOne(() => KulUnit, (unit) => unit.services, { eager: true })
  @ApiProperty({ type: () => KulUnit })
  unit: KulUnit;

  @JoinColumn()
  @OneToOne(() => KulImage, {
    cascade: true,
    nullable: true,
    eager: true,
  })
  @ApiProperty({ type: () => KulImage, nullable: true })
  cover?: KulImage;

  @ManyToOne(() => Shop, (shop) => shop.services, {
    onDelete: "CASCADE",
    orphanedRowAction: "delete",
  })
  shop: Shop;

  @RelationId((service: Service) => service.shop)
  @ApiProperty()
  shopId: string;

  @ManyToOne(() => Category, (category) => category.services, { eager: true })
  @ApiProperty({ type: () => Category })
  category: Category;

  @OneToOne(() => Seed, (seed) => seed.service, {
    cascade: true,
    nullable: true,
  })
  seed?: Seed;

  @OneToMany(() => PlatformView, (view) => view.service, {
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

  static create(
    data: Omit<Service, ExcludedEntityFields | Relations> & PartialRelations,
  ): Service {
    const entity = new Service();
    Object.assign(entity, data);
    return entity;
  }
}
