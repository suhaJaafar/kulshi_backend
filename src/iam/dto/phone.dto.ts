import {
  IsEnum,
  IsInt,
  IsNumberString,
  IsOptional,
  IsPositive,
  MinLength,
} from "class-validator";
import { ApiProperty } from "@nestjs/swagger";
import { PhoneChannel } from "@app/enums";

export class PhoneDto {
  @IsInt()
  @IsPositive()
  @ApiProperty({ example: 964, type: "integer" })
  countryCode: number;

  @IsNumberString()
  @MinLength(4)
  @ApiProperty({ example: "7701123456" })
  phoneNumber: string;

  @IsEnum(PhoneChannel)
  @IsOptional()
  @ApiProperty({ enum: PhoneChannel, default: PhoneChannel.Sms })
  channel?: PhoneChannel;
}
