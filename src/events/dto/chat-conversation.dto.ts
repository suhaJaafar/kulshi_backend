import { OmitType } from "@nestjs/swagger";
import { ChatConversation } from "@app/entities/chat-conversation.entity";

export class ChatConversationDto extends OmitType(ChatConversation, ["user"]) {}

export class ChatConversationMinimalDto extends OmitType(ChatConversationDto, [
  "messages",
]) {}
