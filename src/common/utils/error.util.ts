import { BadRequestException } from "@nestjs/common";
import { ValidationError } from "class-validator";
import { GenericValidationError } from "@app/dto/validation-error.dto";
import { ValidationConstraint, ValidationPropertyPlace } from "@app/enums";

export function makeGenericError(
  errors: ValidationError[],
  propertyPlace: ValidationPropertyPlace = ValidationPropertyPlace.Body,
): BadRequestException {
  const enhancedErrors: GenericValidationError[] = errors.map((err) => {
    return {
      property: err.property,
      propertyPlace,
      message: Object.values(err.constraints ?? {})[0],
      constraint: Object.keys(err.constraints ?? {})[0] as ValidationConstraint,
    };
  });
  return new BadRequestException(enhancedErrors, "VALIDATION_ERROR");
}
