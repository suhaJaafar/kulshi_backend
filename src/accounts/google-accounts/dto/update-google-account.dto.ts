import { ApiProperty } from '@nestjs/swagger';
import { IsDate, IsEmail, IsOptional, IsString } from 'class-validator';

export class UpdateGoogleAccountDto {
  @IsEmail()
  @IsOptional()
  @ApiProperty({ type: String, format: 'email' })
  email?: string;

  @IsDate()
  @IsOptional()
  @ApiProperty({ type: Date })
  emailVerified?: Date;

  @IsString()
  @IsOptional()
  @ApiProperty({ type: String, example: 'https://path.to/image' })
  picture?: string;
}
