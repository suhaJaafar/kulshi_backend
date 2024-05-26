import { ApiProperty, PickType } from "@nestjs/swagger";
import { ChatMessage } from "@app/entities/chat-message.entity";
import { FindOptionsRelations, FindOptionsSelect } from "typeorm";
import { ImageDto } from "@app/dto/image.dto";
import { OrderDto } from "../../orders/dto/order.dto";

export class ChatMessageDto extends PickType(ChatMessage, [
  "id",
  "content",
  "participantType",
  "createdAt",
]) {
  @ApiProperty({ type: ImageDto, nullable: true })
  image?: ImageDto;

  @ApiProperty({ type: OrderDto, nullable: true })
  order?: OrderDto;

  static get Select(): FindOptionsSelect<ChatMessage> {
    return {
      id: true,
      content: true,
      createdAt: true,
      participantType: true,
      image: ImageDto.Select,
      order: OrderDto.Select,
    };
  }

  static get Relations(): FindOptionsRelations<ChatMessage> {
    return {
      image: true,
      order: OrderDto.Relations,
    };
  }

  static fromEntity(entity: ChatMessage): ChatMessageDto {
    return {
      id: entity.id,
      content: entity.content,
      createdAt: entity.createdAt,
      participantType: entity.participantType,
      image: entity.image && ImageDto.fromEntity(entity.image),
      order: entity.order && OrderDto.fromEntity(entity.order),
    };
  }
}

export class ChatMessageStatus {
  @ApiProperty({ type: "integer" })
  status: number;

  @ApiProperty()
  message: string;
}
