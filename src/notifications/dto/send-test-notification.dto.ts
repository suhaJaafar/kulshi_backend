import { BroadcastNotificationDto } from "@app/dto/broadcast-notification.dto";
import { IsNotEmpty, IsString } from "class-validator";
import { ApiProperty } from "@nestjs/swagger";

export class SendTestNotificationDto extends BroadcastNotificationDto {
  @IsString()
  @IsNotEmpty()
  @ApiProperty()
  token: string;
}
