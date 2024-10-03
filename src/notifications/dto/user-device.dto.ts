import { ApiProperty, PickType } from "@nestjs/swagger";
import { IsNotEmpty, IsString } from "class-validator";
import { UserDevice } from "../entities/user-device.entity";

export class CreateUserDeviceDto extends PickType(UserDevice, [
  "token",
  "deviceModel",
  "version",
  "deviceType",
]) {}

export class BroadcastNotificationDto {
  @IsString()
  @ApiProperty()
  title: string;

  @IsNotEmpty()
  @ApiProperty()
  body: string;
}
