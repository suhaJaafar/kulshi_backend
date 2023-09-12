import { IsJWT, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class GoogleTokenDto {
  @IsNotEmpty()
  @IsJWT()
  @ApiProperty()
  token: string;
}
