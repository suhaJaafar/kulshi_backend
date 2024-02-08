import {
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  MinLength,
} from "class-validator";
import { ApiProperty, PartialType, PickType } from "@nestjs/swagger";
import { PhoneDto } from "@app/dto/phone.dto";

export class SupportRequestDto extends PartialType(
  PickType(PhoneDto, ["countryCode", "phoneNumber"]),
) {
  @IsString()
  @IsNotEmpty()
  @ApiProperty()
  name: string;

  @IsEmail()
  @IsOptional()
  @ApiProperty({ nullable: true, required: false })
  email?: string;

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
}
