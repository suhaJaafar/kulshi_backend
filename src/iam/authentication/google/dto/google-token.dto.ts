import { IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class GoogleTokenDto {
  @IsNotEmpty()
  @ApiProperty({ type: String })
  token: string;
}
