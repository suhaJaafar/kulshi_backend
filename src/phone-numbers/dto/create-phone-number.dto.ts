import { ApiProperty } from '@nestjs/swagger';
import { IsMobilePhone, IsNumber } from 'class-validator';

export class CreatePhoneNumberDto {
  @ApiProperty()
  @IsNumber()
  countryCode: number;

  @ApiProperty()
  @IsMobilePhone()
  phoneNumber: string;
}
