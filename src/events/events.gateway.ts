import {
  ConnectedSocket,
  MessageBody,
  OnGatewayConnection,
  OnGatewayDisconnect,
  OnGatewayInit,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from "@nestjs/websockets";
import { Server, Socket } from "socket.io";
import { NestGateway } from "@nestjs/websockets/interfaces/nest-gateway.interface";
import {
  BadRequestException,
  ForbiddenException,
  forwardRef,
  Inject,
  Logger,
  NotAcceptableException,
  UnauthorizedException,
} from "@nestjs/common";
import { WebsocketAuthenticationGuard } from "../common/guards/websocket-authentication.guard";
import { ChatService } from "@app/services/chat/chat.service";
import {
  ChatEmitEvents,
  ChatListenEvents,
  EmitEvents,
  ListenEvents,
} from "@app/dto/chat-events.dto";
import { CreateTextMessageDto } from "@app/dto/create-media.message";
import { ChatMessageDto, ChatMessageStatus } from "@app/dto/chat-message.dto";
import { Errors } from "@app/constants";
import { CreateOrderDto } from "src/orders/dto/create-order.dto";
import { OrdersService } from "src/orders/services/orders.service";
import { OrderStatusService } from "src/orders/services/orderStatus.service";
import { OrderStatusTypes } from "src/common/enums/orders.enum";
import { UserRole } from "@app/enums";
import { OrderStatusDto } from "src/orders/dto/order-status.dto";
import { ChatErrorDto } from "@app/dto/chat-error.dto";
import { UpdateOrderStatusDto } from "@app/dto/update-order-status-details.dto";

@WebSocketGateway({
  namespace: "events",
  cors: {
    origin: process.env.PLATFORM_FRONTEND,
    credentials: true,
  },
  maxHttpBufferSize: 1e7, // 10 MB
})
export class EventsGateway
  implements
    NestGateway,
    OnGatewayInit,
    OnGatewayConnection,
    OnGatewayDisconnect
{
  @WebSocketServer() server: Server<ChatEmitEvents, ChatListenEvents>;
  private readonly logger = new Logger(EventsGateway.name);

  constructor(
    private readonly wsAuthGuard: WebsocketAuthenticationGuard,
    private readonly chatService: ChatService,
    @Inject(forwardRef(() => OrdersService))
    private readonly ordersService: OrdersService,

    @Inject(forwardRef(() => OrderStatusService))
    private readonly orderStatusService: OrderStatusService,
  ) {}

  async afterInit(server: Server) {
    server.use(this.wsAuthGuard.middleware.bind(this.wsAuthGuard));
  }

  @SubscribeMessage(EmitEvents.ChatMessage)
  async handleMessage(
    @ConnectedSocket()
    client: Socket,
    @MessageBody()
    payload: CreateTextMessageDto | Buffer,
  ): Promise<ChatMessageStatus> {
    const conversationId = client.handshake.query.conversationId as string;
    const activeUser = client.handshake.auth as ActiveUserData;

    try {
      if (payload instanceof Buffer) {
        const newMessage = await this.chatService.createMediaMessage(
          +conversationId,
          { file: payload },
          activeUser,
        );
        this.sendChatMessage(newMessage, this.getRoomId(client));
      } else {
        const newMessage = await this.chatService.createTextMessage(
          +conversationId,
          payload,
          activeUser,
        );
        this.sendChatMessage(newMessage, this.getRoomId(client));
      }
    } catch (e) {
      this.logger.error(e);
      return this.getChatError(e);
    }

    return {
      status: 200,
      message: "OK",
    };
  }

  async handleConnection(client: Socket) {
    client.join(this.getRoomId(client));
  }

  async handleDisconnect(client: Socket) {
    client.leave(this.getRoomId(client));
  }

  sendChatMessage(newMessage: ChatMessageDto, roomId: string) {
    return this.server.to(roomId).emit(ListenEvents.ChatMessage, newMessage);
  }

  getChatError(error: Error): ChatMessageStatus {
    let status: number;
    switch (true) {
      case error instanceof BadRequestException:
        status = 400;
        break;
      case error instanceof UnauthorizedException:
        status = 401;
        break;
      case error instanceof ForbiddenException:
        status = 403;
        break;
      default:
        status = 500;
    }

    return {
      status,
      message: error?.message ?? Errors.InternalServerError,
    };
  }

  sendOrderStatusUpdate(orderStatus: OrderStatusDto, conversationId: number) {
    const roomId = `conversation-${conversationId}`;
    return this.server
      .to(roomId)
      .emit(ListenEvents.UpdateOrderStatus, orderStatus);
  }

  @SubscribeMessage(EmitEvents.CreateOrder)
  async handleCreateOrder(
    @MessageBody() createOrderDto: CreateOrderDto,
    @ConnectedSocket() client: Socket,
  ): Promise<void> {
    try {
      const activeUser = client.handshake.auth as ActiveUserData;
      // const conversationId = client.handshake.query.conversationId;
      const conversationIdStr = client.handshake.query.conversationId as string;
      const conversationId = parseInt(conversationIdStr, 10);
      console.log("typeof conversationId", typeof conversationId);
      const chatMessage = await this.chatService.createOrderMessage(
        activeUser,
        createOrderDto,
        conversationId,
      );
      this.sendChatMessage(chatMessage, this.getRoomId(client));
    } catch (error) {
      this.logger.error("Error handling CreateOrder:", error);
      this.server
        .to(client.id)
        .emit(ListenEvents.ChatError, { status: 400, message: error.message });
    }
  }

  @SubscribeMessage(ListenEvents.UpdateOrderStatus)
  async handleUpdateOrderStatus(
    @MessageBody() data: UpdateOrderStatusDto,
    @ConnectedSocket() client: Socket,
  ): Promise<void> {
    try {
      const activeUser = client.handshake.auth as ActiveUserData;
      switch (data.status) {
        case OrderStatusTypes.Accepted:
          if (!activeUser.roles.includes(UserRole.User)) {
            throw new NotAcceptableException("Only users can accept orders.");
          }
          await this.orderStatusService.acceptOrder(data.orderId, activeUser);
          break;
        case OrderStatusTypes.Started:
          if (!activeUser.roles.includes(UserRole.Shop)) {
            throw new NotAcceptableException("Only shops can start orders.");
          }
          await this.orderStatusService.startOrder(data.orderId, activeUser);
          break;

        case OrderStatusTypes.Completed:
          if (!activeUser.roles.includes(UserRole.Shop)) {
            throw new NotAcceptableException("Only shops can complete orders.");
          }
          await this.orderStatusService.completedOrder(
            data.orderId,
            activeUser,
          );
          break;

        case OrderStatusTypes.Canceled:
          if (!activeUser.roles.includes(UserRole.Shop)) {
            throw new NotAcceptableException("Only shops can cancel orders.");
          }
          await this.orderStatusService.cancelOrder(activeUser, data);
          break;

        case OrderStatusTypes.Rejected:
          if (!activeUser.roles.includes(UserRole.Shop)) {
            throw new NotAcceptableException("Only shops can reject orders.");
          }
          await this.orderStatusService.rejectOrder(activeUser, data);
          break;

        default:
          throw new Error("Invalid order status.");
      }
    } catch (error) {
      this.server
        .to(client.id)
        .emit(ListenEvents.ChatError, this.makeChatErrorFromError(error));
    }
  }

  private getRoomId(client: Socket) {
    const conversationId = client.handshake.query.conversationId;
    return `conversation-${conversationId}`;
  }

  private makeChatErrorFromError(error: Error): ChatErrorDto {
    switch (true) {
      case error instanceof UnauthorizedException:
        return { message: error.message, status: 401 };
      case error instanceof ForbiddenException:
        return { message: error.message, status: 403 };
      case error instanceof BadRequestException:
        return { message: error.message, status: 400 };
      case error instanceof NotAcceptableException:
        return { message: error.message, status: 406 };
      default:
        return { message: error.message, status: 500 };
    }
  }
}
