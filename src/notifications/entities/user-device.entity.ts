import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
  Unique,
} from "typeorm";
import { ApiProperty } from "@nestjs/swagger";
import { User } from "@app/entities/user.entity";
import { DeviceTypes } from "../../common/enums/device.types.enum";
import { IsEnum, IsNotEmpty, IsOptional } from "class-validator";

type Relations = keyof Pick<UserDevice, "user">;
type PartialRelations = Partial<Pick<UserDevice, Relations>>;

@Entity()
@Unique(["token"])
export class UserDevice {
  @PrimaryGeneratedColumn()
  @ApiProperty({ type: "integer" })
  id: number;

  @Column()
  @ApiProperty()
  @IsOptional()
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
  @ApiProperty({ enum: DeviceTypes, enumName: "DeviceTypes" })
  deviceType: DeviceTypes;

  @Column()
  @ApiProperty()
  @IsNotEmpty()
  deviceModel: string;

  @Column()
  @IsOptional()
  @ApiProperty()
  version?: string;

  @CreateDateColumn()
  @ApiProperty()
  createdAt: Date;

  static create(
    data: Omit<UserDevice, ExcludedEntityFields | Relations> & PartialRelations,
  ) {
    const entity = new UserDevice();
    Object.assign(entity, data);
    return entity;
  }
}
