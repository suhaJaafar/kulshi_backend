import { IsDate, IsEmail, IsOptional, IsString, IsUUID } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateGoogleAccountDto {
  @IsString()
  @ApiProperty({ type: String })
  googleId: string;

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

  @IsString()
  @IsOptional()
  @ApiProperty({ type: String })
  scope?: string;

  @IsUUID()
  @ApiProperty({ type: String, format: 'uuid' })
  userId: string;
}
