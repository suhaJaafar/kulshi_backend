import {
  ApiBadRequestResponse,
  ApiExtraModels,
  ApiResponseMetadata,
  ApiResponseOptions,
  ApiResponseSchemaHost,
  getSchemaPath,
} from "@nestjs/swagger";
import { ReferenceObject } from "@nestjs/swagger/dist/interfaces/open-api-spec.interface";
import { BadRequestValidationErrorDto } from "@app/dto/bad-request-validation-error.dto";
import { BadRequestParamsErrorDto } from "@app/dto/bad-request-params-error-dto";

type ErrorIn = "body" | "params";

interface Options {
  in?: ErrorIn[];
  description?: string;
}

export function ApiBadRequestGenericResponse({
  in: errorIn,
  description,
}: Options = {}): MethodDecorator {
  return (target, propertyKey, descriptor) => {
    const options: ApiResponseOptions = {
      description: description ?? "Invalid request",
    };

    ApiExtraModels(BadRequestValidationErrorDto, BadRequestParamsErrorDto)(
      target,
      propertyKey,
      descriptor,
    );

    if (!errorIn || !errorIn?.length) {
      // No errorIn provided, use default
      (options as ApiResponseMetadata).type = BadRequestValidationErrorDto;
    } else if (errorIn.length === 1) {
      // Only one errorIn provided, use it
      let type;
      if (errorIn[0] === "body") {
        type = BadRequestValidationErrorDto;
      } else if (errorIn[0] === "params") {
        type = BadRequestParamsErrorDto;
      }
      (options as ApiResponseMetadata).type = type;
    } else {
      // Multiple errorIn provided, use oneOf
      const refs: ReferenceObject[] = [];
      if (errorIn.includes("body")) {
        refs.push({ $ref: getSchemaPath(BadRequestValidationErrorDto) });
      }
      if (errorIn.includes("params")) {
        refs.push({ $ref: getSchemaPath(BadRequestParamsErrorDto) });
      }
      (options as ApiResponseSchemaHost).schema = {
        oneOf: refs,
      };
    }

    ApiBadRequestResponse(options)(target, propertyKey, descriptor);
  };
}
