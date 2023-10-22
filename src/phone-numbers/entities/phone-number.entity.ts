import { ApiProperty } from "@nestjs/swagger";
import { Shop } from "../../shops/entities/shop.entity";
import { User } from "../../users/entities/user.entity";
import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToOne,
  PrimaryGeneratedColumn,
  Unique,
  UpdateDateColumn,
} from "typeorm";
import { Seed } from "../../database/seeder/entities/seed.entity";
import { IsInt, IsMobilePhone, IsPositive } from "class-validator";

type Relations = keyof Pick<PhoneNumber, "shop" | "user" | "seed">;
type PartialRelations = Partial<Pick<PhoneNumber, Relations>>;

@Entity()
@Unique(["countryCode", "phoneNumber"])
export class PhoneNumber {
  @PrimaryGeneratedColumn()
  @ApiProperty()
  id: number;

  @Column()
  @IsInt()
  @IsPositive()
  @ApiProperty({ example: 964 })
  countryCode: number;

  @Column()
  @IsMobilePhone()
  @ApiProperty({ example: "770123456" })
  phoneNumber: string;

  @Column()
  @ApiProperty({ nullable: true })
  phoneVerified?: Date;

  @JoinColumn()
  @OneToOne(() => User, (user) => user.phoneNumber, {
    nullable: true,
    onDelete: "CASCADE",
    orphanedRowAction: "delete",
  })
  user?: User;

  @ManyToOne(() => Shop, (shop) => shop.phoneNumbers, {
    nullable: true,
    onDelete: "CASCADE",
    orphanedRowAction: "delete",
  })
  shop?: Shop;

  @OneToOne(() => Seed, (seed) => seed.phoneNumber, {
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
    data: Omit<PhoneNumber, ExcludedEntityFields | Relations> &
      PartialRelations,
  ): PhoneNumber {
    const entity = new PhoneNumber();
    Object.assign(entity, data);
    return entity;
  }
}
