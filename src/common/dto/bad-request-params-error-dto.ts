import { ApiProperty } from "@nestjs/swagger";

export class BadRequestParamsErrorDto {
  @ApiProperty({ description: "Validation error message in English" })
  message: string;

  @ApiProperty({ default: "Bad Request" })
  error: string;

  @ApiProperty({ default: 400 })
  statusCode: number;
}
