import { ApiProperty } from '@nestjs/swagger';
import { IsDate, IsEnum, IsString } from 'class-validator';
import { BannerStatus } from '../enums';
import { ImageOwnerType } from 'src/images/enums';

export class CreateBannerDto {
  @IsString()
  @ApiProperty({ example: 'Banner Title' })
  title: string;

  @IsString()
  @ApiProperty({ example: 'Short summary' })
  summary: string;

  @IsString()
  @ApiProperty({ example: 'Text content (Supports Markdown)' })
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

  @IsEnum(ImageOwnerType)
  @ApiProperty({ example: 'USER' })
  ownerType: ImageOwnerType;
}
