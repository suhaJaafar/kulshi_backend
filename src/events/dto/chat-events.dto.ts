import { ApiProperty } from "@nestjs/swagger";
import { CreateTextMessageDto } from "@app/dto/create-media.message";
import { ChatMessageDto } from "@app/dto/chat-message.dto";
import { CreateOrderDto } from "src/orders/dto/create-order.dto";
import { OrderStatusDto } from "src/orders/dto/order-status.dto";
import { CreateOrderStatusDto } from "../../orders/dto/create-orderStatus.dto";
import { ChatErrorDto } from "@app/dto/chat-error.dto";

export enum EmitEvents {
  // Custom events
  ChatMessage = "chat_message",
  CreateOrder = "create_order",
  UpdateOrderStatus = "update_order_status",
  // Standard events
  SocketConnect = "connect",
  SocketConnectError = "connect_error",
  SocketDisconnect = "disconnect",
}

export class ChatEmitEvents implements Record<EmitEvents, any> {
  // Custom events
  chat_message: (payload: CreateTextMessageDto | Buffer) => void;
  create_order: (payload: CreateOrderDto | Buffer) => void;
  update_order_status: (payload: CreateOrderStatusDto) => void;
  // Standard events
  connect: () => void;
  connect_error: () => void;
  disconnect: () => void;
}

export enum ListenEvents {
  ChatMessage = "chat_message",
  ChatError = "chat_error",
  UpdateOrderStatus = "update_order_status",
}

export class ChatListenEvents implements Record<ListenEvents, any> {
  chat_message: (payload: ChatMessageDto) => void;
  chat_error: (payload: ChatErrorDto) => void;
  update_order_status: (payload: OrderStatusDto | Buffer) => void;
}

export class ChatEventsDto {
  @ApiProperty({ enum: ListenEvents, enumName: "ChatEmitEvents" })
  listenEvent: ListenEvents;

  @ApiProperty({ enum: EmitEvents, enumName: "ChatListenEvents" })
  emitEvent: EmitEvents;
}
