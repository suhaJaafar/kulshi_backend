import { IsEmail, IsString } from 'class-validator';

export class CreateShopDto {
  @IsString()
  name: string;

  @IsString()
  bio: string;

  @IsString()
  description: string;

  @IsString({ each: true })
  urls: string[];

  @IsString()
  userId: string;
}
