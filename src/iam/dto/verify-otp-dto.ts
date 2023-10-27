import { ApiProperty, OmitType } from "@nestjs/swagger";
import { IsNumber, IsString } from "class-validator";
import { Transform } from "class-transformer";
import { PhoneDto } from "@app/dto/phone.dto";
import { parseStringInt } from "@app/utils";

export class VerifyOtpDto extends OmitType(PhoneDto, ["channel"]) {
  @Transform(parseStringInt)
  @IsNumber()
  @ApiProperty()
  otp: string;

  @IsString()
  @ApiProperty()
  sid: string;
}
