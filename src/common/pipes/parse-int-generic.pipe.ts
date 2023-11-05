import { ArgumentMetadata, ParseIntPipe } from "@nestjs/common";
import { getPropertyPlace, makeGenericError } from "@app/utils";
import { ValidationConstraint } from "@app/enums";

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
        getPropertyPlace(metadata.type),
      );

    return super.transform(value, metadata);
  }
}
