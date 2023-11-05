import { ArgumentMetadata, ParseIntPipe } from "@nestjs/common";
import { makeGenericError } from "@app/utils";
import { ValidationConstraint, ValidationPropertyPlace } from "@app/enums";

export class ParseIntGenericPipe extends ParseIntPipe {
  transform(value: string, metadata: ArgumentMetadata): Promise<number> {
    this.exceptionFactory = (message) =>
      makeGenericError(
        [
          {
            property: metadata.data as string,
            constraints: {
              [ValidationConstraint.IsInt]: message,
            },
          },
        ],
        ValidationPropertyPlace.Params,
      );

    return super.transform(value, metadata);
  }
}
