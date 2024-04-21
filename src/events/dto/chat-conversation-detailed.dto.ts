import { ApiProperty, PickType } from "@nestjs/swagger";
import { ChatConversation } from "@app/entities/chat-conversation.entity";
import { GetShopsDto } from "@app/dto/get-shops.dto";
import { UserDto } from "@app/dto/user.dto";
import { FindOptionsRelations, FindOptionsSelect } from "typeorm";
import { ChatMessageDto } from "@app/dto/chat-message.dto";

export class ChatConversationDetailedDto extends PickType(ChatConversation, [
  "id",
  "updatedAt",
  "closedBy",
]) {
  @ApiProperty({ type: ChatMessageDto, isArray: true })
  messages: ChatMessageDto[];

  @ApiProperty({ type: GetShopsDto })
  shop: GetShopsDto;

  @ApiProperty({ type: UserDto })
  user: UserDto;

  static get Select(): FindOptionsSelect<ChatConversation> {
    return {
      id: true,
      updatedAt: true,
      closedBy: true,
      messages: ChatMessageDto.Select,
      user: UserDto.Select,
      shop: GetShopsDto.Select,
    };
  }

  static get Relations(): FindOptionsRelations<ChatConversation> {
    return {
      messages: ChatMessageDto.Relations,
      user: UserDto.Relations,
      shop: true,
    };
  }

  static fromEntity(entity: ChatConversation): ChatConversationDetailedDto {
    return {
      id: entity.id,
      updatedAt: entity.updatedAt,
      closedBy: entity.closedBy,
      messages: entity.messages.map(ChatMessageDto.fromEntity),
      user: UserDto.fromEntity(entity.user!),
      shop: GetShopsDto.fromEntity(entity.shop!),
    };
  }
}
