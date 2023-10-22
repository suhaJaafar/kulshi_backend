import { ApiProperty, OmitType } from "@nestjs/swagger";
import { IsNumber, IsString } from "class-validator";
import { PhoneDto } from "./phone.dto";
import { Transform } from "class-transformer";
import { parseStringInt } from "../../../../common/utils/parsers.util";

export class VerifyOtpDto extends OmitType(PhoneDto, ["channel"]) {
  @Transform(parseStringInt)
  @IsNumber()
  @ApiProperty()
  otp: string;

  @IsString()
  @ApiProperty()
  sid: string;
}
