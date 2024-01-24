import { ApiProperty } from "@nestjs/swagger";
import {
  IsEmail,
  IsEnum,
  IsInt,
  IsLatitude,
  IsLongitude,
  IsNotEmpty,
  IsNumberString,
  IsOptional,
  IsPositive,
  IsString,
  MinLength,
} from "class-validator";
import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  JoinColumn,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from "typeorm";
import {
  IraqiProvinces,
  ShopRequestStatus,
  SupportedLanguages,
} from "@app/enums";
import { User } from "@app/entities/user.entity";

type Relations = keyof Pick<ShopRequest, "user">;
type PartialRelations = Partial<Pick<ShopRequest, Relations>>;

@Entity()
export class ShopRequest {
  @PrimaryGeneratedColumn()
  @ApiProperty()
  id: number;

  @Column()
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ example: "Shop Name" })
  name: string;

  @Column({ type: "text" })
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ example: "Shop Bio" })
  bio: string;

  @Column({ type: "text" })
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ example: "Shop Description" })
  description: string;

  @Column()
  @IsInt()
  @IsPositive()
  @IsNotEmpty()
  @ApiProperty({ example: 964 })
  countryCode: number;

  @Column()
  @IsNumberString()
  @MinLength(4)
  @IsNotEmpty()
  @ApiProperty({ example: "770123456" })
  phoneNumber: string;

  @Column({ nullable: true })
  @IsEmail()
  @IsOptional()
  @ApiProperty({ nullable: true, example: "example@gmail.com" })
  email?: string;

  @Column({ nullable: true })
  @IsString()
  @IsOptional()
  @ApiProperty({ example: "You message", nullable: true })
  message?: string;

  @Column()
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ example: "Iraq" })
  country: string;

  @Column({
    type: "enum",
    enum: IraqiProvinces,
    enumName: "IraqiProvincesEnum",
  })
  @IsEnum(IraqiProvinces)
  @ApiProperty({
    enum: IraqiProvinces,
    enumName: "IraqiProvincesEnum",
    example: "BAGHDAD",
  })
  state: IraqiProvinces;

  @Column({
    type: "decimal",
    precision: 10,
    scale: 8,
    transformer: { to: (val) => val, from: (val) => parseFloat(val) },
  })
  @IsLatitude()
  @ApiProperty({ type: Number, example: 0.237848734 })
  lat: number;

  @Column({
    type: "decimal",
    precision: 11,
    scale: 8,
    transformer: { to: (val) => val, from: (val) => parseFloat(val) },
  })
  @IsLongitude()
  @ApiProperty({ type: Number, example: 12.37287323 })
  lng: number;

  @Column({ nullable: true })
  @IsEnum(SupportedLanguages)
  @IsOptional()
  @ApiProperty({
    nullable: true,
    required: false,
    enum: SupportedLanguages,
  })
  language: string;

  @Column({
    type: "enum",
    enum: ShopRequestStatus,
    enumName: "ShopRequestStatusEnum",
    default: ShopRequestStatus.PENDING,
  })
  @IsEnum(ShopRequestStatus)
  @ApiProperty({
    enum: ShopRequestStatus,
    enumName: "ShopRequestStatusEnum",
    default: ShopRequestStatus.PENDING,
  })
  status: ShopRequestStatus;

  @JoinColumn()
  @OneToOne(() => User, (user) => user.shopRequest, {
    onDelete: "CASCADE",
    orphanedRowAction: "delete",
    nullable: true,
  })
  @ApiProperty({ type: () => User })
  user?: User;

  @CreateDateColumn()
  @ApiProperty()
  createdAt: Date;

  @UpdateDateColumn()
  @ApiProperty()
  updatedAt: Date;

  @DeleteDateColumn({ name: "deleted_at", type: "timestamp", default: null })
  deletedAt: Date | null;

  static create(
    data: Omit<ShopRequest, ExcludedEntityFields | Relations | "status"> &
      PartialRelations,
  ) {
    const requestShop = new ShopRequest();
    Object.assign(requestShop, data);
    return requestShop;
  }
}
