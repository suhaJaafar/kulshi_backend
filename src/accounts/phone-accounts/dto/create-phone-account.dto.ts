import { ApiProperty } from '@nestjs/swagger';

export class CreatePhoneAccountDto {
  @ApiProperty({ type: String, format: 'phone' })
  phone: string;

  @ApiProperty({ type: Date, nullable: true })
  phoneVerified?: Date;
}
