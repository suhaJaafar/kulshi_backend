import { PaginationQueryDto } from "@app/dto/pagination-query.dto";
import { IsIn, IsOptional, IsString } from "class-validator";
import { ApiProperty } from "@nestjs/swagger";
import { findManyDto } from "@app/dto/find-many.dto";
import {
  ChatConversationAsShopDto,
  ChatConversationAsUserDto,
} from "@app/dto/chat-conversation.dto";

const OrderProps: Array<keyof ChatConversationAsUserDto> = [
  "id",
  "updatedAt",
  "totalMessages",
];

export class FindChatConversationsAsUserQueryDto extends PaginationQueryDto {
  @IsOptional()
  @IsString()
  @IsIn(OrderProps)
  @ApiProperty({ required: false, enum: OrderProps })
  orderBy?: keyof Pick<
    ChatConversationAsUserDto,
    "updatedAt" | "closedBy" | "totalMessages"
  >;
}

export class FindManyChatConversationsAsUserDto extends findManyDto<ChatConversationAsUserDto>(
  ChatConversationAsUserDto,
) {}

export class FindChatConversationsAsShopQueryDto extends PaginationQueryDto {
  @IsOptional()
  @IsString()
  @IsIn(OrderProps)
  @ApiProperty({ required: false, enum: OrderProps })
  orderBy?: keyof Pick<
    ChatConversationAsShopDto,
    "updatedAt" | "closedBy" | "totalMessages"
  >;
}

export class FindManyChatConversationsAsShopDto extends findManyDto<ChatConversationAsShopDto>(
  ChatConversationAsShopDto,
) {}
