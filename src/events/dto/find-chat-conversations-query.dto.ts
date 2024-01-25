import { ChatConversation } from "@app/entities/chat-conversation.entity";
import { PaginationQueryDto } from "@app/dto/pagination-query.dto";
import { IsIn, IsOptional, IsString } from "class-validator";
import { ApiProperty } from "@nestjs/swagger";
import { findManyDto } from "@app/dto/find-many.dto";

const OrderProps: Array<keyof ChatConversation> = [
  "id",
  "createdAt",
  "updatedAt",
];

export class FindChatConversationsQueryDto extends PaginationQueryDto {
  @IsOptional()
  @IsString()
  @IsIn(OrderProps)
  @ApiProperty({ required: false, enum: OrderProps })
  orderBy?: keyof ChatConversation;
}

export class FindManyChatConversationsDto extends findManyDto<ChatConversation>(
  ChatConversation,
) {}
