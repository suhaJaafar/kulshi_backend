import { ApiProperty, OmitType } from '@nestjs/swagger';
import { IsNumberString, IsString } from 'class-validator';
import { PhoneDto } from './phone.dto';

export class VerifyOtpDto extends OmitType(PhoneDto, ['channel']) {
  @IsNumberString()
  @ApiProperty()
  otp: string;

  @IsString()
  @ApiProperty()
  sid: string;
}
