import { ApiBadRequestResponse, ApiResponseOptions } from "@nestjs/swagger";
import { ValidationErrorDto } from "@app/dto/validation-error.dto";

interface Options {
  description?: string;
}

export function ApiBadRequestGenericResponse({
  description,
}: Options = {}): MethodDecorator {
  return (target, propertyKey, descriptor) => {
    const options: ApiResponseOptions = {
      description: description ?? "Invalid request",
      type: ValidationErrorDto,
    };

    ApiBadRequestResponse(options)(target, propertyKey, descriptor);
  };
}
