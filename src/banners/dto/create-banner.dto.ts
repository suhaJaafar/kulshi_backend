import { ApiProperty } from '@nestjs/swagger';
import { IsBooleanString, IsDateString, IsString } from 'class-validator';

export class CreateBannerDto {
  @ApiProperty({ example: 'Banner Title' })
  title: string;

  @ApiProperty({ example: 'Short summary' })
  summary: string;

  @ApiProperty({ example: 'Text content (Supports Markdown)' })
  content: string;

  @ApiProperty()
  active: boolean;

  @ApiProperty()
  startAt: Date;

  @ApiProperty()
  expireAt: Date;

  @ApiProperty({ type: 'string', format: 'binary' })
  cover: Express.Multer.File;
}

export class CreateBannerFormDataDto {
  @IsString()
  @ApiProperty({ example: 'Banner Title' })
  title: string;

  @IsString()
  @ApiProperty({ example: 'Short summary' })
  summary: string;

  @IsString()
  @ApiProperty({ example: 'Text content (Supports Markdown)' })
  content: string;

  @IsBooleanString()
  @ApiProperty({ type: Boolean })
  active: string;

  @IsDateString()
  @ApiProperty({ type: Date })
  startAt: string;

  @IsDateString()
  @ApiProperty({ type: Date })
  expireAt: string;

  @ApiProperty({ type: 'string', format: 'binary' })
  cover: Express.Multer.File;
}
