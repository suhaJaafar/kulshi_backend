import { IsMobilePhone, IsNumber } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class PhoneDto {
  @IsNumber({}, {})
  @ApiProperty({ type: Number, minimum: 1, maximum: 999 })
  countryCode: number;

  @IsMobilePhone()
  @ApiProperty({ type: String, example: '7701123456' })
  phoneNumber: string;
}
