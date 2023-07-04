import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, IsString } from 'class-validator';

export class CreatePhoneNumberDto {
  @ApiProperty()
  @IsString()
  post_code: string;

  @ApiProperty()
  @IsNumber()
  phone_number: number;
}
