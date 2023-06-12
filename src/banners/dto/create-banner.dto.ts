import { ApiProperty } from '@nestjs/swagger';

export class CreateBannerDto {
  @ApiProperty({ example: 'Banner Title' })
  title: string;

  @ApiProperty({ example: 'Short Description' })
  shortDes: string;

  @ApiProperty({ example: 'Long Description' })
  longDes: string;

  @ApiProperty({ type: 'string', format: 'binary' })
  cover: any;

  @ApiProperty({ type: 'array', items: { type: 'string', format: 'binary' } })
  images: any[];
}
