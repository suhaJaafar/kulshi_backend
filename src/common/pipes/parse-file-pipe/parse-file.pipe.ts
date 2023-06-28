import { ParseFilePipeBuilder } from '@nestjs/common';

export const ParseFilePipe = new ParseFilePipeBuilder()
  .addFileTypeValidator({ fileType: /jpe?g|png|webp|svg/ })
  .addMaxSizeValidator({ maxSize: 2 * 1024 * 1024 }) // 2MB
  .build();
