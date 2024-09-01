import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  NotFoundException,
  Param,
  Post,
  Query,
} from "@nestjs/common";
import {
  ApiBody,
  ApiExtraModels,
  ApiNotAcceptableResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from "@nestjs/swagger";
import { AuthType, Tag, UserRole } from "@app/enums";
import {
  ActiveUser,
  ApiBadRequestGenericResponse,
  ApiInternalServerErrorGenericResponse,
  ApiNoContentGenericResponse,
  ApiUnauthorizedGenericResponse,
  Auth,
  Roles,
} from "@app/decorators";
import { JoinConversationDto } from "@app/dto/join-conversation.dto";
import { ChatService } from "@app/services/chat/chat.service";
import { ParseIntGenericPipe } from "@app/pipes";
import {
  FindChatConversationsAsShopQueryDto,
  FindChatConversationsAsUserQueryDto,
  FindManyChatConversationsAsShopDto,
  FindManyChatConversationsAsUserDto,
} from "@app/dto/find-chat-conversations-query.dto";
import { ChatEventsDto } from "@app/dto/chat-events.dto";
import {
  CreateMediaMessage,
  CreateTextMessageDto,
} from "@app/dto/create-media.message";
import { ChatMessageDto, ChatMessageStatus } from "@app/dto/chat-message.dto";
import {
  ChatConversationAsShopDto,
  ChatConversationAsUserDto,
  ChatConversationDto,
} from "@app/dto/chat-conversation.dto";
import { ChatConversationDetailedDto } from "@app/dto/chat-conversation-detailed.dto";
import { CreateOrderDto } from "@app/dto/create-order.dto";
import { OrderSnapshotServiceDto } from "@app/dto/order-snapshot-service.dto";
import { UpdateOrderStatusDto } from "@app/dto/update-order-status-details.dto";

@Controller("chat")
@ApiTags(Tag.Chat)
// @Roles(UserRole.User)
// @Auth(AuthType.Bearer, AuthType.Cookie)
@Auth(AuthType.None)
@ApiInternalServerErrorGenericResponse()
@ApiUnauthorizedGenericResponse()
@ApiExtraModels(
  ChatEventsDto,
  ChatMessageDto,
  CreateTextMessageDto,
  CreateMediaMessage,
  ChatMessageStatus,
  CreateOrderDto,
  OrderSnapshotServiceDto,
  UpdateOrderStatusDto,
)
export class ChatController {
  constructor(private readonly chatService: ChatService) {}

  @Post("start-conversation")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    operationId: "startConversation",
    summary: "Start a conversation with a shop",
  })
  @ApiBody({ type: JoinConversationDto })
  @ApiOkResponse({
    type: ChatConversationDto,
    description: "The conversation entity to use to send messages",
  })
  @ApiNotAcceptableResponse()
  @ApiBadRequestGenericResponse()
  async startConversation(
    @Body() dto: JoinConversationDto,
    @ActiveUser() activeUser: ActiveUserData,
  ): Promise<ChatConversationDto> {
    const existingConversation =
      await this.chatService.findConversationWithShop(activeUser, dto.shopId);
    if (existingConversation) return existingConversation;

    return this.chatService.createConversation(activeUser, dto.shopId);
  }

  @Get("by-id/:id")
  @ApiOperation({
    operationId: "getConversationById",
    summary: "Get a conversation by id",
  })
  @ApiParam({ name: "id", type: "integer" })
  @ApiOkResponse({
    type: ChatConversationDetailedDto,
    description: "The conversation entity",
  })
  @ApiBadRequestGenericResponse()
  async getConversationById(
    @ActiveUser() activeUser: ActiveUserData,
    @Param("id", ParseIntGenericPipe) id: number,
  ): Promise<ChatConversationDetailedDto> {
    const conversation = await this.chatService.findConversationById(
      id,
      activeUser,
    );
    if (!conversation) throw new NotFoundException();
    return conversation;
  }

  @Get("conversations")
  @ApiOperation({
    operationId: "getConversationsAsUser",
    summary: "Get all conversations for the current user",
  })
  @ApiOkResponse({
    type: FindManyChatConversationsAsUserDto,
    description: "All conversations for the current user",
  })
  getConversationsAsUser(
    @ActiveUser() activeUser: ActiveUserData,
    @Query() params: FindChatConversationsAsUserQueryDto = {},
  ): Promise<FindManyResponse<ChatConversationAsUserDto>> {
    return this.chatService.findAllChatConversationsAsUser(activeUser, params);
  }

  @Get("conversations-as-shop")
  @Roles(UserRole.Shop)
  @ApiOperation({
    operationId: "getConversationsAsShop",
    summary: "Get all conversations for the current shop",
  })
  @ApiOkResponse({
    type: FindManyChatConversationsAsShopDto,
    description: "All conversations for the current shop",
  })
  getConversationsAsShopOwner(
    @ActiveUser() activeUser: ActiveUserData,
    @Query() params: FindChatConversationsAsShopQueryDto = {},
  ): Promise<FindManyResponse<ChatConversationAsShopDto>> {
    return this.chatService.findAllChatConversationsAsShop(activeUser, params);
  }

  @Delete("conversations/:id")
  @ApiOperation({
    operationId: "deleteConversation",
    summary: "Delete a conversation by id",
  })
  @ApiParam({ name: "id", type: "integer" })
  @ApiNoContentGenericResponse()
  @ApiNotAcceptableResponse()
  @ApiBadRequestGenericResponse()
  async deleteConversation(
    @ActiveUser() activeUser: ActiveUserData,
    @Param("id", ParseIntGenericPipe) id: number,
  ) {
    return this.chatService.deleteConversation(id, activeUser);
  }
}
