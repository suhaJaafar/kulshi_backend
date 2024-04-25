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
  Logger,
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
  @WebSocketServer() server: Server<ChatListenEvents, ChatEmitEvents>;
  private readonly logger = new Logger(EventsGateway.name);

  constructor(
    private readonly wsAuthGuard: WebsocketAuthenticationGuard,
    private readonly chatService: ChatService,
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
    return this.server.to(roomId).emit(EmitEvents.ChatMessage, newMessage);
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

  private getRoomId(client: Socket) {
    const conversationId = client.handshake.query.conversationId;
    return `conversation-${conversationId}`;
  }

  @SubscribeMessage(EmitEvents.CreateOrder)
  async handleCreateOrder(
    @MessageBody() createOrderDto: CreateOrderDto,
    @ConnectedSocket() client: Socket,
  ): Promise<void> {
    try {
      const conversationId = client.handshake.query.conversationId as string;
      const activeUser = client.handshake.auth as ActiveUserData;
      const message = this.chatService.createOrderMessage(
        +conversationId,
        createOrderDto,
        activeUser,
      );
      this.sendChatMessage(await message, this.getRoomId(client));
    } catch (error) {
      this.server
        .to(client.id)
        .emit(EmitEvents.ChatError, { status: 400, message: error.message });
    }
  }

  @SubscribeMessage(ListenEvents.UpdateOrderStatus)
  async handleUpdateOrderStatus(
    @MessageBody()
    data: {
      orderId: string;
      status: OrderStatusTypes;
      statusMessage?: string;
      updatedAt: Date;
    },
    @ConnectedSocket() client: Socket,
  ): Promise<void> {
    try {
      const activeUser = client.handshake.auth as ActiveUserData;

      switch (data.status) {
        case OrderStatusTypes.Accepted:
          if (!activeUser.roles.includes(UserRole.User)) {
            throw new Error("Unauthorized: Only users can accept orders.");
          }
          await this.orderStatusService.acceptOrder(data.orderId, activeUser);
          break;

        case OrderStatusTypes.Started:
          if (!activeUser.roles.includes(UserRole.Shop)) {
            throw new Error("Unauthorized: Only shops can start orders.");
          }
          await this.orderStatusService.startedOrder(data.orderId, activeUser);
          break;

        case OrderStatusTypes.Completed:
          if (!activeUser.roles.includes(UserRole.Shop)) {
            throw new Error("Unauthorized: Only shops can complete orders.");
          }
          await this.orderStatusService.completedOrder(
            data.orderId,
            activeUser,
          );
          break;

        case OrderStatusTypes.Canceled:
          if (!activeUser.roles.includes(UserRole.Shop)) {
            throw new Error("Unauthorized: Only shops can cancel orders.");
          }
          await this.orderStatusService.cancelOrder(activeUser, data.orderId, {
            statusMessage: data.statusMessage || "",
          });
          break;

        case OrderStatusTypes.Rejected:
          if (!activeUser.roles.includes(UserRole.Shop)) {
            throw new Error("Unauthorized: Only shops can reject orders.");
          }
          await this.orderStatusService.rejectOrder(
            data.orderId,
            {
              statusMessage: data.statusMessage || "",
            },
            activeUser,
          );
          break;

        default:
          throw new Error("Invalid order status.");
      }

      // Emit an event back to the client indicating success
      this.server
        .to(this.getRoomId(client))
        .emit(EmitEvents.OrderStatusUpdated, data);
    } catch (error) {
      this.server.to(client.id).emit(EmitEvents.OrderStatusError, {
        message: error.message,
        status: 500,
      });
    }
  }
}
