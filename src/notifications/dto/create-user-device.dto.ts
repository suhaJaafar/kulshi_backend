import { PickType } from "@nestjs/swagger";
import { UserDevice } from "../entities/user-device.entity";

export class CreateUserDeviceDto extends PickType(UserDevice, [
  "token",
  "deviceModel",
  "version",
  "deviceType",
]) {}
