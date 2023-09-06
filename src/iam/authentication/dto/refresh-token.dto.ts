import { IsJWT } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class RefreshTokenDto {
  @IsJWT()
  @ApiProperty()
  refreshToken: string;
}
