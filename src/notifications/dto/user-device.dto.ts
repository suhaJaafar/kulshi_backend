import { ApiProperty, PickType } from "@nestjs/swagger";
import { IsNotEmpty, IsString } from "class-validator";
import { UserDevice } from "../entities/user-device.entity";

export class SaveUserDeviceDto extends PickType(UserDevice, [
  "token",
  "deviceModule",
  "version",
  "deviceType",
  "createdAt",
]) {}

export class BroadcastNotificationDto {
  @IsString()
  @ApiProperty()
  title: string;

  @IsNotEmpty()
  @ApiProperty()
  body: string;
}

export class SendNotificationDto {
  @IsString()
  @ApiProperty()
  title: string;

  @IsNotEmpty()
  @ApiProperty()
  body: string;
}
