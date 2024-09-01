import { ApiProperty } from "@nestjs/swagger";
import { IsString } from "class-validator";
export class UpdateFcmTokenDto {
  @IsString()
  @ApiProperty()
  userId: string;

  @IsString()
  @ApiProperty()
  fcmToken: string;
}
