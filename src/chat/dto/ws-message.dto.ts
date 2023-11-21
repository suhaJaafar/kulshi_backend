import { IsNotEmpty, IsString, IsUUID } from "class-validator";
import { ApiProperty } from "@nestjs/swagger";

export class WsMessageDto {
  @IsUUID()
  @ApiProperty({
    type: String,
    format: "uuid",
    description: "The sender's id",
  })
  senderId: string;

  @IsUUID()
  @ApiProperty({
    type: String,
    format: "uuid",
    description: "The receiver's id",
  })
  receiverId: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({
    type: String,
    description: "The message",
  })
  message: string;
}
