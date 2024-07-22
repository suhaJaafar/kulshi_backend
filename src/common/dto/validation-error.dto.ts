import { ApiProperty } from "@nestjs/swagger";
import { ValidationConstraint, ValidationPropertyPlace } from "@app/enums";

interface Options {
  property: string;
  message: string;
  constraint?: ValidationConstraint;
  propertyPlace?: ValidationPropertyPlace;
}

interface ValidationError {
  message: GenericValidationError[];
  error: "VALIDATION_ERROR";
  statusCode: 400;
}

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

  constructor({
    property,
    message,
    propertyPlace = ValidationPropertyPlace.Body,
    constraint = ValidationConstraint.IsInvalid,
  }: Options) {
    this.property = property;
    this.message = message;
    this.constraint = constraint;
    this.propertyPlace = propertyPlace;
  }

  static errorFrom(instances: Options[]): ValidationError;
  static errorFrom(instance: Options): ValidationError;
  static errorFrom(options: Options | Options[]): ValidationError {
    if (Array.isArray(options)) {
      return {
        message: options.map((o) => new GenericValidationError(o)),
        error: "VALIDATION_ERROR",
        statusCode: 400,
      };
    } else {
      return {
        message: [new GenericValidationError(options)],
        error: "VALIDATION_ERROR",
        statusCode: 400,
      };
    }
  }
}

export class ValidationErrorDto implements GenericError {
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
    type: "integer",
  })
  statusCode: number;
}
