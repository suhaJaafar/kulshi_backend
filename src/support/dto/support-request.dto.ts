import {
  IsEmail,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsNumberString,
  IsOptional,
  IsPositive,
  IsString,
  MinLength,
  ValidateIf,
} from "class-validator";
import { ApiProperty } from "@nestjs/swagger";
import { PhoneChannel } from "@app/enums";
import { Transform } from "class-transformer";

export class SupportRequestDto {
  @IsString()
  @IsNotEmpty()
  @ApiProperty()
  name: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(3)
  @ApiProperty()
  subject: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(10)
  @ApiProperty()
  message: string;

  @IsOptional()
  @IsEmail()
  @ApiProperty({ nullable: true, required: false })
  @ValidateIf((o: SupportRequestDto) => !o.phoneNumber || !!o.email)
  @Transform((v) => v.value.trim() ?? null)
  email?: string;

  @IsOptional()
  @IsInt()
  @IsPositive()
  @ApiProperty({
    example: 964,
    type: "integer",
    required: false,
    nullable: true,
  })
  @ValidateIf((o: SupportRequestDto) => !o.email || !!o.countryCode)
  countryCode?: number;

  @IsOptional()
  @IsNumberString()
  @MinLength(4)
  @ApiProperty({ example: "7701123456", required: false, nullable: true })
  @ValidateIf((o: SupportRequestDto) => !o.email || !!o.phoneNumber)
  @Transform((v) => v.value.trim() ?? null)
  phoneNumber?: string;

  @IsOptional()
  @IsEnum(PhoneChannel)
  @ApiProperty({
    enum: PhoneChannel,
    default: PhoneChannel.Sms,
    required: false,
    nullable: true,
  })
  @ValidateIf((o: SupportRequestDto) => !o.email || !!o.channel)
  @Transform((v) => v.value.trim() ?? null)
  channel?: PhoneChannel;
}
