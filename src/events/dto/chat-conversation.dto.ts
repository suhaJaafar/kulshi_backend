import { ApiProperty, PickType } from "@nestjs/swagger";
import { ChatConversation } from "@app/entities/chat-conversation.entity";
import { GetShopsDto } from "@app/dto/get-shops.dto";
import { UserDto } from "@app/dto/user.dto";
import { FindOptionsRelations, FindOptionsSelect } from "typeorm";

export class ChatConversationDto extends PickType(ChatConversation, [
  "id",
  "updatedAt",
  "closedBy",
]) {
  @ApiProperty()
  totalMessages: number;

  static get Select(): FindOptionsSelect<ChatConversation> {
    return {
      id: true,
      updatedAt: true,
      closedBy: true,
      messages: { id: true },
    };
  }

  static get Relations(): FindOptionsRelations<ChatConversation> {
    return {
      messages: true,
    };
  }

  static fromEntity(entity: ChatConversation): ChatConversationDto {
    return {
      id: entity.id,
      updatedAt: entity.updatedAt,
      closedBy: entity.closedBy,
      totalMessages: entity.messages.length,
    };
  }
}

export class ChatConversationAsUserDto extends ChatConversationDto {
  @ApiProperty({ type: GetShopsDto })
  shop: GetShopsDto;

  static get Select(): FindOptionsSelect<ChatConversation> {
    return {
      ...ChatConversationDto.Select,
      shop: GetShopsDto.Select,
    };
  }

  static get Relations(): FindOptionsRelations<ChatConversation> {
    return {
      ...ChatConversationDto.Relations,
      shop: true,
    };
  }

  static fromEntity(entity: ChatConversation): ChatConversationAsUserDto {
    return {
      ...ChatConversationDto.fromEntity(entity),
      shop: GetShopsDto.fromEntity(entity.shop!),
    };
  }
}

export class ChatConversationAsShopDto extends ChatConversationDto {
  @ApiProperty({ type: UserDto })
  user: UserDto;

  static get Select(): FindOptionsSelect<ChatConversation> {
    return {
      ...ChatConversationDto.Select,
      user: UserDto.Select,
    };
  }

  static get Relations(): FindOptionsRelations<ChatConversation> {
    return {
      ...ChatConversationDto.Relations,
      user: UserDto.Relations,
    };
  }

  static fromEntity(entity: ChatConversation): ChatConversationAsShopDto {
    return {
      ...ChatConversationDto.fromEntity(entity),
      user: UserDto.fromEntity(entity.user!),
    };
  }
}
