import { ChatMessage } from "@app/entities/chat-message.entity";
import { PaginationQueryDto } from "@app/dto/pagination-query.dto";
import { IsIn, IsOptional, IsString } from "class-validator";
import { ApiProperty } from "@nestjs/swagger";
import { findManyDto } from "@app/dto/find-many.dto";

const OrderProps: Array<keyof ChatMessage> = ["id", "message", "createdAt"];

export class FindChatMessagesQueryDto extends PaginationQueryDto {
  @IsOptional()
  @IsString()
  @IsIn(OrderProps)
  @ApiProperty({ required: false, enum: OrderProps })
  orderBy?: keyof ChatMessage;
}

export class FindManyChatMessagesDto extends findManyDto<ChatMessage>(
  ChatMessage,
) {}
