import { ApiProperty } from "@nestjs/swagger";
import { CreateTextMessageDto } from "@app/dto/create-media.message";
import { ChatMessageDto, ChatMessageStatus } from "@app/dto/chat-message.dto";
import { CreateOrderDto } from "src/orders/dto/create-order.dto";
import { OrderStatusDto } from "src/orders/dto/order-status.dto";
import { Order } from "src/orders/entities/order.entity";

export enum EmitEvents {
  ChatMessage = "chat_message",
  CreateOrder = "create_order",
  ChatError = "chat_error",
  SocketConnect = "connect",
  SocketConnectError = "connect_error",
  SocketDisconnect = "disconnect",
  UpdateOrderStatus = "update_order_status",
  OrderStatusError = "order_status_error",
}

export enum ListenEvents {
  ChatMessage = "chat_message",
  UpdateOrderStatus = "update_order_status",
  CreateOrder = "create_order",

}

export class ChatListenEvents implements Record<ListenEvents, any> {
  chat_message: (payload: CreateTextMessageDto | Buffer) => void;
  create_order: (payload: CreateOrderDto | Buffer) => void;
  update_order_status: (payload: OrderStatusDto | Buffer) => void;
}

export class ChatEmitEvents implements Record<EmitEvents, any> {
  chat_message: (payload: ChatMessageDto) => void;
  chat_error: (payload: ChatMessageStatus) => void;
  create_order: (payload: Order) => void;
  update_order_status: (payload: OrderStatusDto) => void;
  order_completed: (orderId: number) => void;
  order_status_error: (payload: ChatMessageStatus) => void;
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
