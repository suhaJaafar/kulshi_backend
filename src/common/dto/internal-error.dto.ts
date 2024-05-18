import { ApiProperty } from "@nestjs/swagger";

export class InternalErrorDto {
  @ApiProperty()
  message: string;

  @ApiProperty({
    description: "The error details",
    nullable: true,
  })
  error?: string;

  @ApiProperty({ default: 500, type: "integer" })
  statusCode: number;
}
