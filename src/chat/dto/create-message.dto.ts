import { ApiProperty, PickType } from "@nestjs/swagger";
import { ChatMessage } from "@app/entities/chat-message.entity";

export class CreateMessageDto extends PickType(ChatMessage, ["message"]) {
  @ApiProperty({
    type: "array",
    items: { type: "string", format: "binary" },
    required: false,
    nullable: true,
  })
  images?: Express.Multer.File[];
}
