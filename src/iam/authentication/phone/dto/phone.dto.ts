import { IsInt, IsMobilePhone, IsPositive } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class PhoneDto {
  @IsInt()
  @IsPositive()
  @ApiProperty({ example: 964 })
  countryCode: number;

  @IsMobilePhone()
  @ApiProperty({ example: '7701123456' })
  phoneNumber: string;
}
