import { ApiProperty, OmitType } from "@nestjs/swagger";
import { ChatMessage } from "@app/entities/chat-message.entity";

export class ChatMessageDto extends OmitType(ChatMessage, [
  "conversation",
  "user",
  "shop",
]) {}

export class ChatMessageStatus {
  @ApiProperty()
  status: number;

  @ApiProperty()
  message: string;
}
