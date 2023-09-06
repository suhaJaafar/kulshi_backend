import { ApiProperty } from '@nestjs/swagger';

export class AddShopImagesDto {
  @ApiProperty({
    type: 'array',
    items: { type: 'string', format: 'binary' },
    required: true,
  })
  images: Express.Multer.File[];
}
