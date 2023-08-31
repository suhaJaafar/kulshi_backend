import { Gender } from '../enums';
import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNumber, IsOptional, IsString } from 'class-validator';

export class CreateUserDto {
  @ApiProperty({ example: 'John' })
  @IsString()
  givenName: string;

  @ApiProperty({ example: 'Doe', nullable: true })
  @IsString()
  @IsOptional()
  familyName?: string;

  @ApiProperty({ enum: Gender, nullable: true })
  @IsString()
  @IsOptional()
  gender?: Gender;

  @ApiProperty({ format: 'email', nullable: true })
  @IsEmail()
  @IsOptional()
  email?: string;

  @ApiProperty({ type: 'number' })
  @IsString()
  post_code: number;

  @ApiProperty({ type: 'number' })
  @IsNumber()
  phone_number: number;
}
