import { ApiProperty } from '@nestjs/swagger';
import { IsNumberString } from 'class-validator';
import { PhoneDto } from './phone.dto';

export class VerifyOtpDto extends PhoneDto {
  @IsNumberString()
  @ApiProperty()
  otp: string;
}
