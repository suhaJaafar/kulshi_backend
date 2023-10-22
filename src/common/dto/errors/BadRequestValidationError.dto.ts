import { ApiProperty } from "@nestjs/swagger";
import { ValidationConstraint } from "../../enums/validation-types.enum";

class ValidationError {
  @ApiProperty({
    description: "The name of the invalid property",
    example: "name",
  })
  property: string;

  @ApiProperty({
    description: "Validation error in English",
    example: "name must be a string",
  })
  message: string;

  @ApiProperty({
    description: "The validation constraint causing the error",
    enum: ValidationConstraint,
    enumName: "ValidationConstraintEnum",
    example: ValidationConstraint.IsString,
  })
  constraint: ValidationConstraint;
}

export class BadRequestValidationErrorDto {
  @ApiProperty({
    type: [ValidationError],
    description: "An array of validation errors",
  })
  message: ValidationError[];

  @ApiProperty({
    default: "VALIDATION_ERROR",
    description: "The error type",
  })
  error: string;

  @ApiProperty({
    default: 400,
    description: "The HTTP status code",
  })
  statusCode: number;
}
