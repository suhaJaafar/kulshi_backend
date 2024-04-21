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

  static get Select(): FindOptionsSelect<ChatConversation> {
    return {
      id: true,
      updatedAt: true,
      closedBy: true,
      messages: ChatMessageDto.Select,
    };
  }

  static get Relations(): FindOptionsRelations<ChatConversation> {
    return {
      messages: ChatMessageDto.Relations,
    };
  }

  static fromEntity(entity: ChatConversation): ChatConversationDetailedDto {
    return {
      id: entity.id,
      updatedAt: entity.updatedAt,
      closedBy: entity.closedBy,
      messages: entity.messages.map(ChatMessageDto.fromEntity),
    };
  }
}

export class ChatConversationDetailedAsUserDto extends ChatConversationDetailedDto {
  @ApiProperty({ type: GetShopsDto })
  shop: GetShopsDto;

  static get Select(): FindOptionsSelect<ChatConversation> {
    return {
      ...ChatConversationDetailedDto.Select,
      shop: GetShopsDto.Select,
    };
  }

  static get Relations(): FindOptionsRelations<ChatConversation> {
    return {
      ...ChatConversationDetailedDto.Relations,
      shop: true,
    };
  }

  static fromEntity(
    entity: ChatConversation,
  ): ChatConversationDetailedAsUserDto {
    return {
      ...ChatConversationDetailedDto.fromEntity(entity),
      shop: GetShopsDto.fromEntity(entity.shop!),
    };
  }
}

export class ChatConversationDetailedAsShopDto extends ChatConversationDetailedDto {
  @ApiProperty({ type: UserDto })
  user: UserDto;

  static get Select(): FindOptionsSelect<ChatConversation> {
    return {
      ...ChatConversationDetailedDto.Select,
      user: UserDto.Select,
    };
  }

  static get Relations(): FindOptionsRelations<ChatConversation> {
    return {
      ...ChatConversationDetailedDto.Relations,
      user: UserDto.Relations,
    };
  }

  static fromEntity(
    entity: ChatConversation,
  ): ChatConversationDetailedAsShopDto {
    return {
      ...ChatConversationDetailedDto.fromEntity(entity),
      user: UserDto.fromEntity(entity.user!),
    };
  }
}
