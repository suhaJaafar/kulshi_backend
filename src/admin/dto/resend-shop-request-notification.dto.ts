import { ApiProperty } from "@nestjs/swagger";
import { IsEnum, IsInt } from "class-validator";
import { NotificationChannel } from "@app/enums";

export class ResendShopRequestNotificationDto {
  @IsInt()
  @ApiProperty({ type: "integer" })
  shopRequestId: number;

  @IsEnum(NotificationChannel)
  @ApiProperty({
    enum: NotificationChannel,
    enumName: "NotificationChannelEnum",
  })
  channel: NotificationChannel;
}
