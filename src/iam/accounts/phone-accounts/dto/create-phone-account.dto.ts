import { ApiProperty } from '@nestjs/swagger';

export class CreatePhoneAccountDto {
  @ApiProperty({ type: String, format: 'phone', example: '+964770123456' })
  phone: string;

  @ApiProperty({ type: String, example: '+964' })
  countryCode: string;

  @ApiProperty({ type: Date, nullable: true })
  phoneVerified?: Date;
}
