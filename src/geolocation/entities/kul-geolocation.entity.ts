import { ApiProperty } from "@nestjs/swagger";
import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  OneToOne,
  Point,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from "typeorm";
import { IsInt, IsLatitude, IsLongitude, IsNotEmpty, IsNumber, IsOptional, IsString } from "class-validator";
import { Shop } from "@app/entities/shop.entity";
import { User } from "@app/entities/user.entity";
import { Seed } from "@app/entities/seed.entity";

type Relations = keyof Pick<KulGeolocation, "user" | "shop" | "seed">;
type PartialRelations = Partial<Pick<KulGeolocation, Relations>>;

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

  @IsNumber()
  @IsOptional()
  @ApiProperty({ type: Number, default: 0.237848734 })
  lat?: number;

  @IsNumber()
  @IsOptional()
  @ApiProperty({ type: Number, default: 12.37287323 })
  lng?: number;


  @Column("geography", { srid: 4326 })
  coordinates: Point;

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
