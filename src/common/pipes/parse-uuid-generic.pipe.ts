import { ArgumentMetadata, ParseUUIDPipe } from "@nestjs/common";
import { getPropertyPlace, makeGenericError } from "@app/utils";
import { ValidationConstraint } from "@app/enums";

export class ParseUUIDGenericPipe extends ParseUUIDPipe {
  transform(value: string, metadata: ArgumentMetadata): Promise<string> {
    this.exceptionFactory = (message) =>
      makeGenericError(
        [
          {
            property: metadata.data as string,
            constraints: {
              [ValidationConstraint.IsUUID]: message,
            },
          },
        ],
        getPropertyPlace(metadata.type),
      );
    return super.transform(value, metadata);
  }
}
