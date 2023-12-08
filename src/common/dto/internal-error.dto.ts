import { ApiProperty } from "@nestjs/swagger";

export class InternalErrorDto {
  @ApiProperty({ default: "Internal server error" })
  message: string;

  @ApiProperty({
    description: "The error details",
    nullable: true,
  })
  error?: string;

  @ApiProperty({ default: 500 })
  statusCode: number;
}
