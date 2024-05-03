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
  Inject,
  Logger,
  UnauthorizedException,
  forwardRef,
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
import { OrderDto } from "src/orders/dto/order.dto";
import { Order } from "src/orders/entities/order.entity";
import { OrderStatusDto } from "src/orders/dto/order-status.dto";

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
    return this.server.to(roomId).emit(EmitEvents.ChatMessage, newMessage);
  }

  sendOrderMessage(newOrderMessage: Order, roomId: string) {
    return this.server.to(roomId).emit(EmitEvents.CreateOrder, newOrderMessage);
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

  sendOrderStatusUpdate(orderStatus: OrderStatusDto, conversationId: number) {
    const roomId = `conversation-${conversationId}`;
    return this.server
      .to(roomId)
      .emit(EmitEvents.UpdateOrderStatus, orderStatus);
  }
  // sendOrderStatusMessage(newOrdeStatusMessage: OrderStatusDto, roomId: string) {
  //   return this.server.to(roomId).emit(EmitEvents.OrderStatusUpdated, newOrdeStatusMessage);
  // }
  @SubscribeMessage(EmitEvents.CreateOrder)
  async handleCreateOrder(
    @MessageBody() createOrderDto: CreateOrderDto,
    @ConnectedSocket() client: Socket,
  ): Promise<void> {
    try {
      console.log("Received CreateOrder event");
      const activeUser = client.handshake.auth as ActiveUserData;
      const [order, chatMessage] = await this.ordersService.create(
        activeUser,
        createOrderDto
      );
      console.log("Order created with ID:", order.id);
      this.sendOrderMessage(order, this.getRoomId(client));
    } catch (error) {
      console.error("Error handling CreateOrder:", error);
      this.server
        .to(client.id)
        .emit(EmitEvents.ChatError, { status: 400, message: error.message });
    }
  }
  

  // @SubscribeMessage(EmitEvents.CreateOrder)
  // async handleCreateOrder(
  //   @MessageBody() createOrderDto: CreateOrderDto,
  //   @ConnectedSocket() client: Socket,
  // ): Promise<void> {
  //   try {
  //     const activeUser = client.handshake.auth as ActiveUserData;
  //     const [order, chatMessage] = await this.chatService.createOrderMessage(
  //       createOrderDto,
  //       activeUser,
  //     );
  //     this.sendChatMessage(chatMessage, this.getRoomId(client));
  //   } catch (error) {
  //     this.server
  //       .to(client.id)
  //       .emit(EmitEvents.ChatError, { status: 400, message: error.message });
  //   }
  // }

  @SubscribeMessage(ListenEvents.UpdateOrderStatus)
  async handleUpdateOrderStatus(
    @MessageBody()
    data: {
      id: number;
      orderId: string;
      status: OrderStatusTypes;
      statusMessage?: string | undefined;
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
      this.server
        .to(this.getRoomId(client))
        .emit(EmitEvents.UpdateOrderStatus, data);
    } catch (error) {
      this.server.to(client.id).emit(EmitEvents.OrderStatusError, {
        message: error.message,
        status: 500,
      });
    }
  }
}
