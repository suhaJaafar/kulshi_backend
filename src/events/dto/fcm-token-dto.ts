import { PickType } from "@nestjs/swagger";
import { FindOptionsSelect } from "typeorm";
import { Notification } from "../../notifications/entities/notification.entity";

export class FcmTokenDto extends PickType(Notification, [
  "id",
  "updatedAt",
  "createdAt",
  "token",
]) {
  static get Select(): FindOptionsSelect<Notification> {
    return {
      id: true,
      token: true,
      createdAt: true,
      updatedAt: true,
    };
  }

  static fromEntity(entity: Notification): FcmTokenDto {
    return {
      id: entity.id,
      token: entity.token,
      createdAt: entity.createdAt,
      updatedAt: entity.updatedAt,
    };
  }
}
