import { ApiNotFoundResponse } from "@nestjs/swagger";
import { NotFoundErrorDto } from "../dto/errors/NotFoundError.dto";

interface Options {
  description?: string;
}

export const ApiNotFoundGenericResponse =
  ({ description }: Options = {}): MethodDecorator =>
  (target, propertyKey, descriptor) => {
    ApiNotFoundResponse({
      description: description ?? "Resource not found",
      type: NotFoundErrorDto,
    })(target, propertyKey, descriptor);
  };
