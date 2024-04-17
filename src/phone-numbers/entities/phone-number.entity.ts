import { ApiProperty } from "@nestjs/swagger";
import {
  BeforeInsert,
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
import { IsInt, IsNumberString, IsPositive, MinLength } from "class-validator";
import { Shop } from "@app/entities/shop.entity";
import { User } from "@app/entities/user.entity";
import { Seed } from "@app/entities/seed.entity";

type Relations = keyof Pick<PhoneNumber, "shop" | "user" | "seed">;
type PartialRelations = Partial<Pick<PhoneNumber, Relations>>;

@Entity()
@Unique(["user", "shop", "countryCode", "phoneNumber"])
export class PhoneNumber {
  @PrimaryGeneratedColumn()
  @ApiProperty({ type: "integer" })
  id: number;

  @Column()
  @IsInt()
  @IsPositive()
  @ApiProperty({ example: 964, type: "integer" })
  countryCode: number;

  @Column()
  @IsNumberString()
  @MinLength(4)
  @ApiProperty({ example: "770123456" })
  phoneNumber: string;

  @Column({ nullable: true })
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
    data: Omit<
      PhoneNumber,
      ExcludedEntityFields | Relations | "removeLeadingZeroInPhoneNumber"
    > &
      PartialRelations,
  ): PhoneNumber {
    const entity = new PhoneNumber();
    Object.assign(entity, data);
    return entity;
  }

  @BeforeInsert()
  @BeforeInsert()
  private removeLeadingZeroInPhoneNumber(): void {
    if (this.phoneNumber.startsWith("0")) {
      this.phoneNumber = this.phoneNumber.replace(/^0+/, "");
    }
  }
}
