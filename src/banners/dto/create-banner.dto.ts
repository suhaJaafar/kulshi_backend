import { ApiProperty } from '@nestjs/swagger';
import { IsDate, IsEnum, IsString, isString, isUUID } from 'class-validator';
import { Status } from '../enums';

export class CreateBannerDto {
  @IsString()
  @ApiProperty({ example: 'Banner Title' })
  title: string;

  @IsString()
  @ApiProperty({ example: 'Short Description' })
  shortDes: string;

  @IsString()
  @ApiProperty({ example: 'Long Description' })
  longDes: string;

  @IsEnum(Status)
  @ApiProperty({ example: 'active' })
  status: Status;

  @IsDate()
  @ApiProperty({ type: Date })
  startDate: Date;

  @IsDate()
  @ApiProperty({ type: Date })
  expireDate: Date;

  @IsString()
  @ApiProperty({ type: 'string', format: 'binary' })
  cover: any;

  @IsString()
  @ApiProperty({
    type: 'simple-array',
    items: { type: 'string', format: 'binary' },
  })
  images: any[];
}
