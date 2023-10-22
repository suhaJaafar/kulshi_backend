import {
  ParseFileOptions,
  ParseFilePipe as NestParseFilePipe,
  ParseFilePipeBuilder,
} from "@nestjs/common";
import { supportedImageTypesRegex } from "../../constants";

export class ParseFilePipe extends NestParseFilePipe {
  constructor(options?: Omit<ParseFileOptions, "validators">) {
    super();
    return new ParseFilePipeBuilder()
      .addFileTypeValidator({ fileType: supportedImageTypesRegex })
      .addMaxSizeValidator({ maxSize: 2 * 1024 * 1024 }) // 2MB
      .build(options);
  }
}
