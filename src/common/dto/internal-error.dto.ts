import { ApiProperty } from "@nestjs/swagger";
import { Errors } from "@app/constants";

export class InternalErrorDto {
  @ApiProperty({
    default: Errors.INTERNAL_SERVER_ERROR,
    enum: Errors,
    enumName: "ResponseErrorMessage",
  })
  message: string;

  @ApiProperty({
    description: "The error details",
    nullable: true,
  })
  error?: string;

  @ApiProperty({ default: 500 })
  statusCode: number;
}
