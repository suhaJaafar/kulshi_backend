import { ApiProperty } from '@nestjs/swagger';
import { IsDate, IsEnum, IsString } from 'class-validator';
import { BannerStatus } from '../enums';

export class CreateBannerDto {
  @IsString()
  @ApiProperty({ example: 'Banner Title' })
  title: string;

  @IsString()
  @ApiProperty({ example: 'Short Description' })
  summary: string;

  @IsString()
  @ApiProperty({ example: 'Long Description' })
  content: string;

  @IsEnum(BannerStatus)
  @ApiProperty({ example: 'ACTIVE' })
  bannerStatus: BannerStatus;

  @IsDate()
  @ApiProperty({ type: Date })
  startDate: Date;

  @IsDate()
  @ApiProperty({ type: Date })
  expireDate: Date;

  @ApiProperty({ type: 'string', format: 'binary' })
  cover: Express.Multer.File;

  @IsString() // Add this decorator
  @ApiProperty({ example: 'USER' }) // Add this property
  ownerType: string; // Add this field
}
