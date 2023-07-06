import { ApiProperty } from '@nestjs/swagger';
import { IsNumber } from 'class-validator';

export class CreatePhoneNumberDto {
  @ApiProperty()
  @IsNumber()
  post_code: number;

  @ApiProperty()
  @IsNumber()
  phone_number: number;
}
