import {
  ArgumentMetadata,
  Injectable,
  Optional,
  PipeTransform,
} from "@nestjs/common";
import {
  getPropertyPlace,
  makeGenericError,
  parseStringDate,
} from "@app/utils";
import { ParseEnumPipeOptions } from "@nestjs/common/pipes/parse-enum.pipe";

type Options = Pick<ParseEnumPipeOptions, "optional">;

@Injectable()
export class ParseDateGenericPipe
  implements PipeTransform<string, Date | undefined>
{
  constructor(@Optional() private options?: Options) {}

  transform(value: string, metadata: ArgumentMetadata): Date | undefined {
    const parsedDate = parseStringDate({ value });

    // Successfully parsed
    if (parsedDate instanceof Date && !isNaN(parsedDate.getTime()))
      return parsedDate;

    // Optional and not provided
    if (!value && this.options?.optional) return undefined;

    // Required and invalid
    throw makeGenericError(
      [
        {
          property: metadata.data as string,
          constraints: {
            isDate: "Invalid date format",
          },
        },
      ],
      getPropertyPlace(metadata.type),
    );
  }
}
