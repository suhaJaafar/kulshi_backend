import { ArgumentMetadata, ParseUUIDPipe } from "@nestjs/common";
import { makeGenericError } from "@app/utils";
import { ValidationConstraint, ValidationPropertyPlace } from "@app/enums";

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
        ValidationPropertyPlace.Params,
      );
    return super.transform(value, metadata);
  }
}
