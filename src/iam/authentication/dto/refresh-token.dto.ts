import { IsJWT, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class RefreshTokenDto {
  @IsJWT()
  @IsOptional()
  @ApiProperty({ type: String })
  refreshToken: string;
}
