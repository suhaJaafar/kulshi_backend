import { ApiProperty, OmitType } from "@nestjs/swagger";
import { IsNumberString, IsString } from "class-validator";
import { PhoneDto } from "@app/dto/phone.dto";

export class VerifyOtpDto extends OmitType(PhoneDto, ["channel"]) {
  @IsNumberString()
  @ApiProperty({ pattern: "^[0-9]{6}$" })
  otp: string;

  @IsString()
  @ApiProperty()
  sid: string;
}
