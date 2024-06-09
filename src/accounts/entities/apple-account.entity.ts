import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from "typeorm";
import { ApiProperty } from "@nestjs/swagger";
import {
  IsDate,
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
} from "class-validator";
import { User } from "@app/entities/user.entity";

type Relations = keyof Pick<AppleAccount, "user">;
type PartialRelations = Partial<Pick<AppleAccount, Relations>>;

@Entity()
export class AppleAccount {
  @PrimaryGeneratedColumn("uuid")
  @ApiProperty({ format: "uuid" })
  id: string;

  @Column()
  @IsString()
  @IsNotEmpty()
  @ApiProperty()
  appleId: string;

  @Column()
  @IsEmail()
  @ApiProperty({ format: "email" })
  email: string;

  @Column()
  @IsDate()
  @IsOptional()
  @ApiProperty()
  emailVerified?: Date;

  @JoinColumn()
  @OneToOne(() => User, (user) => user.facebookAccount, {
    onDelete: "CASCADE",
    orphanedRowAction: "delete",
  })
  user?: User;

  @CreateDateColumn()
  @ApiProperty()
  createdAt: Date;

  @UpdateDateColumn()
  @ApiProperty()
  updatedAt: Date;

  static create(
    data: Omit<AppleAccount, ExcludedEntityFields | Relations> &
      PartialRelations,
  ) {
    const entity = new AppleAccount();
    Object.assign(entity, data);
    return entity;
  }
}
