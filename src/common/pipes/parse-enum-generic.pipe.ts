import { ArgumentMetadata, ParseEnumPipe } from "@nestjs/common";
import { makeGenericError } from "@app/utils";
import {
  SupportedLanguages,
  ValidationConstraint,
  ValidationPropertyPlace,
} from "@app/enums";
import { ParseEnumPipeOptions } from "@nestjs/common/pipes/parse-enum.pipe";

interface Options extends ParseEnumPipeOptions {
  propertyPlace?: ValidationPropertyPlace;
}

export class ParseEnumGenericPipe<T = any> extends ParseEnumPipe {
  propertyPlace: ValidationPropertyPlace = ValidationPropertyPlace.Params;

  constructor(enumType: T, { propertyPlace, ...options }: Options = {}) {
    super(enumType, options);

    if (propertyPlace) {
      this.propertyPlace = propertyPlace;
    }
  }

  transform(value: string, metadata: ArgumentMetadata): Promise<string> {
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
        this.propertyPlace,
      );
    return super.transform(value, metadata);
  }
}

export async function parseEnumGeneric<T>(
  enumType: T,
  name: string,
  place?: ValidationPropertyPlace,
): Promise<T> {
  const pipe = new ParseEnumGenericPipe(SupportedLanguages, {
    propertyPlace: place,
  });
  const result = await pipe.transform(enumType as any, {
    data: name,
    type: "custom",
  });
  return result as T;
}
