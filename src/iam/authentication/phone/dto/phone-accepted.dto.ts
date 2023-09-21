import { ApiProperty } from '@nestjs/swagger';

export class PhoneAcceptedDto {
  @ApiProperty()
  sid: string;
}
