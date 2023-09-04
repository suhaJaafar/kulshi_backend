import { ApiProperty } from '@nestjs/swagger';
import { IsNumber } from 'class-validator';
import { PhoneDto } from './phone.dto';

export class VerifyOtpDto extends PhoneDto {
  @IsNumber()
  @ApiProperty({ type: Number })
  otp: number;
}
