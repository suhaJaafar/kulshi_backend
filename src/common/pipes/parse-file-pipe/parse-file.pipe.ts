import { ParseFilePipeBuilder } from '@nestjs/common';
import { supportedImageTypesRegex } from '../../constants';

export const ParseFilePipe = new ParseFilePipeBuilder()
  .addFileTypeValidator({ fileType: supportedImageTypesRegex })
  .addMaxSizeValidator({ maxSize: 2 * 1024 * 1024 }) // 2MB
  .build();
