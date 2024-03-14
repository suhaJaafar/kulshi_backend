import { ApiProperty } from "@nestjs/swagger";
import { CreateTextMessageDto } from "@app/dto/create-media.message";
import { ChatMessageDto, ChatMessageStatus } from "@app/dto/chat-message.dto";
import { CreateOrderDto } from "src/orders/dto/create-order.dto";

export enum EmitEvents {
  ChatMessage = "chat_message",
  OrderMessage = "order_message",
  ChatError = "chat_error",
  SocketConnect = "connect",
  SocketConnectError = "connect_error",
  SocketDisconnect = "disconnect",
}

export enum ListenEvents {
  ChatMessage = "chat_message",
}

export class ChatListenEvents implements Record<ListenEvents, any> {
  chat_message: (payload: CreateTextMessageDto | Buffer) => void;
}

export class ChatEmitEvents implements Record<EmitEvents, any> {
  chat_message: (payload: ChatMessageDto) => void;
  chat_error: (payload: ChatMessageStatus) => void;
  order_message: (payload: CreateOrderDto) => void;
  connect: () => void;
  connect_error: () => void;
  disconnect: () => void;
}

export class ChatEventsDto {
  @ApiProperty({ enum: ListenEvents, enumName: "ChatEmitEvents" })
  listenEvent: ListenEvents;

  @ApiProperty({ enum: EmitEvents, enumName: "ChatListenEvents" })
  emitEvent: EmitEvents;
}
