import { ApiProperty, PickType } from "@nestjs/swagger";
import { FindOptionsRelations, FindOptionsSelect } from "typeorm";
import { UserDevice } from "../entities/user-device.entity";
import { UserDto } from "@app/dto/user.dto";

export class UserDeviceDetailsDto extends PickType(UserDevice, [
  "id",
  "token",
  "deviceModule",
  "deviceType",
  "version",
]) {
  @ApiProperty({ type: UserDto, nullable: true })
  user?: UserDto;

  static get Select(): FindOptionsSelect<UserDevice> {
    return {
      id: true,
      token: true,
      deviceModule: true,
      deviceType: true,
      version: true,
      user: UserDto.Select,
    };
  }

  static get Relations(): FindOptionsRelations<UserDevice> {
    return {
      user: UserDto.Relations,
    };
  }

  static fromEntity(entity: UserDevice): UserDeviceDetailsDto {
    return {
      id: entity.id,
      token: entity.token,
      deviceModule: entity.deviceModule,
      deviceType: entity.deviceType,
      version: entity.version,
      user: entity.user ? UserDto.fromEntity(entity.user) : undefined,
    };
  }
}
