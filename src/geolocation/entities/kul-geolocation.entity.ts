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
import { IsInt, IsNotEmpty, IsOptional, IsString } from "class-validator";
import { Shop } from "@app/entities/shop.entity";
import { User } from "@app/entities/user.entity";
import { Seed } from "@app/entities/seed.entity";
import { KulGeoLocationPoint } from "@app/dto/point-geolocation.dto";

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

  @Column("geography", { spatialFeatureType: "Point", srid: 4326 })
  @ApiProperty({ type: KulGeoLocationPoint })
  coordinates: KulGeoLocationPoint;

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
