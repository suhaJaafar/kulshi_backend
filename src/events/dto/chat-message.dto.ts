import { ApiProperty, PickType } from "@nestjs/swagger";
import { ChatMessage } from "@app/entities/chat-message.entity";
import { FindOptionsRelations, FindOptionsSelect } from "typeorm";
import { ImageDto } from "@app/dto/image.dto";

export class ChatMessageDto extends PickType(ChatMessage, [
  "id",
  "content",
  "participantType",
  "createdAt",
]) {
  @ApiProperty({ type: ImageDto, nullable: true })
  image?: ImageDto;

  static get Select(): FindOptionsSelect<ChatMessage> {
    return {
      id: true,
      content: true,
      createdAt: true,
      participantType: true,
      image: ImageDto.Select,
    };
  }

  static get Relations(): FindOptionsRelations<ChatMessage> {
    return {
      image: true,
    };
  }

  static fromEntity(entity: ChatMessage): ChatMessageDto {
    return {
      id: entity.id,
      content: entity.content,
      createdAt: entity.createdAt,
      participantType: entity.participantType,
      image: entity.image,
    };
  }
}

export class ChatMessageStatus {
  @ApiProperty({ type: "integer" })
  status: number;

  @ApiProperty()
  message: string;
}
