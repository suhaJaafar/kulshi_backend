import { ApiProperty } from "@nestjs/swagger";
import { ValidationConstraint, ValidationPropertyPlace } from "@app/enums";

export class GenericValidationError {
  @ApiProperty({
    description: "The name of the invalid property",
    example: "name",
  })
  property: string;

  @ApiProperty({
    description: "The place of the invalid property",
    enum: ValidationPropertyPlace,
    enumName: "ValidationPropertyPlaceEnum",
    example: ValidationPropertyPlace.Body,
  })
  propertyPlace: ValidationPropertyPlace;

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

export class ValidationErrorDto {
  @ApiProperty({
    type: [GenericValidationError],
    description: "An array of validation errors",
  })
  message: GenericValidationError[];

  @ApiProperty({
    description: "The error details",
    nullable: true,
  })
  error?: string;

  @ApiProperty({
    default: 400,
    description: "The HTTP status code",
  })
  statusCode: number;
}
