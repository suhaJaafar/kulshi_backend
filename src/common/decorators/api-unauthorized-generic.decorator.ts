import { ApiUnauthorizedResponse } from "@nestjs/swagger";
import { UnauthorizedErrorDto } from "../dto/errors/UnauthorizedError.dto";

interface Options {
  description?: string;
}

export const ApiUnauthorizedGenericResponse =
  ({ description }: Options = {}): MethodDecorator =>
  (target, propertyKey, descriptor) => {
    ApiUnauthorizedResponse({
      type: UnauthorizedErrorDto,
      description: description ?? "Unauthorized",
    })(target, propertyKey, descriptor);
  };
