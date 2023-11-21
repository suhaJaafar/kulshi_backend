import { WsMessageDto } from "./ws-message.dto";
import { ApiProperty } from "@nestjs/swagger";

export class WsPayloadDto {
  @ApiProperty({
    type: Number,
    description: "The request status",
  })
  status: number;

  @ApiProperty({
    type: WsMessageDto,
    nullable: true,
    description: "The data object containing the message",
  })
  data?: WsMessageDto;

  @ApiProperty({
    type: Error,
    nullable: true,
    description: "The error object",
  })
  error?: Error;
}
