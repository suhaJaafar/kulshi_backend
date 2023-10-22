import { ApiProperty } from "@nestjs/swagger";

export class NotFoundErrorDto {
  @ApiProperty({ default: "Not Found" })
  message: string;

  @ApiProperty({ default: 404 })
  statusCode: number;
}
