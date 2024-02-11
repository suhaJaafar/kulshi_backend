import { ApiProperty } from "@nestjs/swagger";
import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from "typeorm";
import {
  IsInt,
  IsLatitude,
  IsLongitude,
  IsNotEmpty,
  IsOptional,
  IsString,
} from "class-validator";
import { Shop } from "@app/entities/shop.entity";
import { User } from "@app/entities/user.entity";
import { Seed } from "@app/entities/seed.entity";

type Relations = keyof Pick<KulGeolocation, "user" | "shop" | "seed">;
type PartialRelations = Partial<Pick<KulGeolocation, Relations>>;

// Transforms string decimal to number
const transformer = {
  to(value: any) {
    return value;
  },
  from(value: any) {
    return parseFloat(value);
  },
};

@Entity("geolocation")
export class KulGeolocation {
  @PrimaryGeneratedColumn()
  @ApiProperty()
  id: number;

  @Column()
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ example: "Iraq" })
  country: string;

  @Column({ nullable: true })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ example: "12456", nullable: true })
  postCode?: string;

  @Column()
  @IsNotEmpty()
  @IsString()
  @ApiProperty({ example: "Baghdad" })
  state: string;

  @Column({ nullable: true })
  @IsOptional()
  @IsString()
  @ApiProperty({ example: "Haifa street", nullable: true })
  street?: string;

  @Column({ nullable: true })
  @IsOptional()
  @IsInt()
  @ApiProperty({ example: 100, nullable: true })
  houseNumber?: number;

  @Column({ nullable: true })
  @IsOptional()
  @IsString()
  @ApiProperty({ example: "Next to City Haul tower", nullable: true })
  extraInfo?: string;

  @Column("decimal", { precision: 10, scale: 6, transformer, default: 0.000000 })
  @IsLatitude()
  @ApiProperty({ default: 0.000000000 })
  lat: number;

  @Column("decimal", { precision: 10, scale: 6, transformer, default: 0.000000 })
  @IsLongitude()
  @ApiProperty({ default: 0.000000000 })
  lng: number;

  @JoinColumn()
  @OneToOne(() => Shop, (shop) => shop.location, {
    onDelete: "CASCADE",
    orphanedRowAction: "delete",
    nullable: true,
  })
  shop?: Shop;

  @JoinColumn()
  @OneToOne(() => User, (user) => user.location, {
    onDelete: "CASCADE",
    orphanedRowAction: "delete",
    nullable: true,
  })
  user?: User;

  @OneToOne(() => Seed, (seed) => seed.location, {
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
    data: Omit<KulGeolocation, ExcludedEntityFields | Relations> &
      PartialRelations,
  ): KulGeolocation {
    const entity = new KulGeolocation();
    Object.assign(entity, data);
    return entity;
  }
}
