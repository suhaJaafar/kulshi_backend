import { ApiProperty } from "@nestjs/swagger";
import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  OneToOne,
  PrimaryGeneratedColumn,
  Unique,
  UpdateDateColumn,
} from "typeorm";
import { IsDate, IsEnum } from "class-validator";
import { Transform } from "class-transformer";
import { Shop } from "@app/entities/shop.entity";
import { Weekday } from "@app/enums";
import { Seed } from "@app/entities/seed.entity";
import { parseStringDate } from "@app/utils";

type Relations = keyof Pick<OpeningHour, "shop" | "seed">;
type PartialRelations = Partial<Pick<OpeningHour, Relations>>;

@Entity()
@Unique(["day", "shop"])
export class OpeningHour {
  @PrimaryGeneratedColumn()
  @ApiProperty({ type: "integer" })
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
