import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  OneToOne,
  PrimaryGeneratedColumn,
  Unique,
  UpdateDateColumn,
} from "typeorm";
import { ApiProperty, ApiTags } from "@nestjs/swagger";
import {
  IsDate,
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
} from "class-validator";
import { User } from "@app/entities/user.entity";
import { Tag } from "@app/enums";

type Relations = keyof Pick<GoogleAccount, "user">;
type PartialRelations = Partial<Pick<GoogleAccount, Relations>>;

@Entity()
@ApiTags(Tag.Accounts)
@Unique(["googleId", "email"])
export class GoogleAccount {
  @PrimaryGeneratedColumn("uuid")
  @ApiProperty({ format: "uuid" })
  id: string;

  @Column({ unique: true })
  @IsString()
  @IsNotEmpty()
  @ApiProperty()
  googleId: string;

  @Column({ unique: true })
  @IsEmail()
  @ApiProperty({ format: "email" })
  email: string;

  @Column({ nullable: true })
  @IsOptional()
  @IsDate()
  @ApiProperty({ nullable: true })
  emailVerified?: Date;

  @Column({ nullable: true })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ nullable: true, example: "https://path.to/image" })
  picture?: string;

  @JoinColumn()
  @OneToOne(() => User, (user) => user.googleAccount, {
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
    data: Omit<GoogleAccount, ExcludedEntityFields | Relations> &
      PartialRelations,
  ) {
    const entity = new GoogleAccount();
    Object.assign(entity, data);
    return entity;
  }
}
