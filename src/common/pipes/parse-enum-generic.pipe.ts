import { ArgumentMetadata, ParseEnumPipe } from "@nestjs/common";
import { getPropertyPlace, makeGenericError } from "@app/utils";
import { ValidationConstraint } from "@app/enums";

export class ParseEnumGenericPipe extends ParseEnumPipe {
  transform(
    value: string,
    metadata: ArgumentMetadata,
  ): Promise<typeof this.enumType> {
    this.exceptionFactory = (message) =>
      makeGenericError(
        [
          {
            property: metadata.data as string,
            constraints: {
              [ValidationConstraint.IsEnum]: message,
            },
          },
        ],
        getPropertyPlace(metadata.type),
      );
    return super.transform(value, metadata);
  }
}
