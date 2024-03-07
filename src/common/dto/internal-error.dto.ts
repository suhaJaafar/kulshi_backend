import { ApiProperty } from "@nestjs/swagger";
import { Errors } from "@app/constants";

export class InternalErrorDto {
  @ApiProperty({
    default: Errors.InternalServerError,
    enum: Errors,
    enumName: "ResponseErrorMessage",
  })
  message: string;

  @ApiProperty({
    description: "The error details",
    nullable: true,
  })
  error?: string;

  @ApiProperty({ default: 500, type: "integer" })
  statusCode: number;
}
