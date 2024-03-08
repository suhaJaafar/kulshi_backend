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
      .addMaxSizeValidator({ maxSize: 5 * 1024 * 1024 }) // 5MB
      .build({
        ...options,
        exceptionFactory: this.exceptionFactory,
      }) as any;
  }

  exceptionFactory = (message: string) => {
    return makeGenericError(
      [
        {
          property: "file",
          constraints: {
            [ValidationConstraint.IsFile]: message,
          },
        },
      ],
      ValidationPropertyPlace.Body,
    );
  };
}
