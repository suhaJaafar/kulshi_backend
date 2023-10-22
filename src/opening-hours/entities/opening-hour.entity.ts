import { ApiProperty } from "@nestjs/swagger";
import { Shop } from "../../shops/entities/shop.entity";
import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from "typeorm";
import { Weekday } from "../enums";
import { IsDate, IsEnum } from "class-validator";
import { Seed } from "../../database/seeder/entities/seed.entity";
import { Transform } from "class-transformer";
import { parseStringDate } from "../../common/utils/parsers.util";

type Relations = keyof Pick<OpeningHour, "shop" | "seed">;
type PartialRelations = Partial<Pick<OpeningHour, Relations>>;

@Entity()
export class OpeningHour {
  @PrimaryGeneratedColumn()
  @ApiProperty()
  id: number;

  @Column()
  @Transform(parseStringDate)
  @IsDate()
  @ApiProperty()
  openFrom: Date;

  @Column()
  @Transform(parseStringDate)
  @IsDate()
  @ApiProperty()
  openTo: Date;

  @Column({ type: "enum", enum: Weekday })
  @IsEnum(Weekday)
  @ApiProperty({ enum: Weekday })
  day: Weekday;

  @ManyToOne(() => Shop, (shop) => shop.openingHours, {
    onDelete: "CASCADE",
    orphanedRowAction: "delete",
  })
  shop: Shop;

  @OneToOne(() => Seed, (seed) => seed.openingHour, {
    cascade: true,
    nullable: true,
  })
  seed?: Seed;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  static create(
    data: Omit<OpeningHour, ExcludedEntityFields | "shop"> &
      Partial<Pick<OpeningHour, Relations> & PartialRelations>,
  ): OpeningHour {
    const entity = new OpeningHour();
    Object.assign(entity, data);
    return entity;
  }
}
