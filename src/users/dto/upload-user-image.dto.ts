import { ApiProperty } from '@nestjs/swagger';

export class UploadUserImageDto {
  @ApiProperty({
    type: 'file',
    format: 'binary',
    required: true,
  })
  file: Express.Multer.File;
}
