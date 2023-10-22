import { ApiProperty } from "@nestjs/swagger";

export class UnauthorizedErrorDto {
  @ApiProperty({ default: "Unauthorized" })
  message: string;

  @ApiProperty({ default: 400 })
  statusCode: number;
}
