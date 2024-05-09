import { ApiProperty } from "@nestjs/swagger";

export class ChatErrorDto {
  @ApiProperty()
  status: number;

  @ApiProperty()
  message: string;
}
