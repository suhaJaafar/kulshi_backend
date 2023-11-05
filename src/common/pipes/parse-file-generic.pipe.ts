import {
  ParseFileOptions,
  ParseFilePipe,
  ParseFilePipeBuilder,
} from "@nestjs/common";
import { supportedImageTypesRegex } from "@app/constants";
import { makeGenericError } from "@app/utils";
import { ValidationConstraint, ValidationPropertyPlace } from "@app/enums";

export class ParseFileGenericPipe extends ParseFilePipe {
  constructor(options?: Omit<ParseFileOptions, "validators">) {
    super();
    return new ParseFilePipeBuilder()
      .addFileTypeValidator({ fileType: supportedImageTypesRegex })
      .addMaxSizeValidator({ maxSize: 2 * 1024 * 1024 }) // 2MB
      .build(options);
  }

  transform(value: any): Promise<any> {
    this.exceptionFactory = (message) =>
      makeGenericError(
        [
          {
            property: "file",
            constraints: {
              [ValidationConstraint.IsFile]: message,
            },
          },
        ],
        ValidationPropertyPlace.Params,
      );
    return super.transform(value);
  }
}
