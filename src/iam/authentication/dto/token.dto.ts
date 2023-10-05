import { IsNotEmpty, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class TokenDto {
  @IsNotEmpty()
  @IsString()
  @ApiProperty()
  token: string;
}
