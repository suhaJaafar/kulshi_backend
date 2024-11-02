import { Column, CreateDateColumn, Entity, ManyToOne, PrimaryGeneratedColumn, Unique } from "typeorm";
import { ApiProperty } from "@nestjs/swagger";
import { User } from "@app/entities/user.entity";
import { DeviceTypes } from "@app/enums";
import { IsEnum, IsNotEmpty, IsOptional, IsString } from "class-validator";

type Relations = keyof Pick<UserDevice, "user">;
type PartialRelations = Partial<Pick<UserDevice, Relations>>;

@Entity()
@Unique(["token"])
export class UserDevice {
  @PrimaryGeneratedColumn()
  @ApiProperty({ type: "integer" })
  id: number;

  @Column()
  @IsNotEmpty()
  @IsString()
  @ApiProperty()
  token: string;

  @ManyToOne(() => User, (user) => user.userDevices, {
    nullable: true,
    onDelete: "SET NULL",
  })
  user?: User;

  @Column({
    type: "enum",
    enum: DeviceTypes,
    enumName: "DeviceTypes",
  })
  @IsEnum(DeviceTypes)
  @ApiProperty({
    enum: DeviceTypes,
    enumName: "DeviceTypes",
    example: DeviceTypes.Android,
  })
  deviceType: DeviceTypes;

  @Column({ nullable: true })
  @IsOptional()
  @ApiProperty({
    required: false,
    nullable: true,
    example: "Samsung Galaxy S10",
  })
  deviceModel?: string;

  @Column({ nullable: true })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ required: false, nullable: true, example: "15.0.0" })
  version?: string;

  @CreateDateColumn()
  @ApiProperty()
  createdAt: Date;

  static create(data: Omit<UserDevice, ExcludedEntityFields | Relations> & PartialRelations) {
    const entity = new UserDevice();
    Object.assign(entity, data);
    return entity;
  }
}
