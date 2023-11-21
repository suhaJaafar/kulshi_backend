import {
  ConnectedSocket,
  MessageBody,
  OnGatewayConnection,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
  WsException,
  WsResponse,
} from "@nestjs/websockets";
import { ChatService } from "./services/chat.service";
import { Server, Socket } from "socket.io";
import { UsersService } from "@app/services/users.service";
import { Logger, UseGuards } from "@nestjs/common";
import { Auth, Roles } from "@app/decorators";
import { AuthType, UserRole } from "@app/enums";
import { AuthenticationGuard } from "@app/guards";
import { WsMessageDto } from "@app/dto/ws-message.dto";
import { AuthenticationService } from "@app/services/authentication.service";
import { User } from "@app/entities/user.entity";

// @UseGuards(WebSocketAuthenticationGuard)
// @Auth(AuthType.Cookie, AuthType.Bearer)
// @Roles(UserRole.USER)
@WebSocketGateway({
  cors: {
    origin: "*",
    methods: ["GET", "POST"],
    transports: ["websocket", "polling"],
    credentials: true,
  },
  allowEIO3: true,
})
export class ChatGateway implements OnGatewayConnection {
  @WebSocketServer() server: Server;
  private logger: Logger = new Logger("ChatGateway");
  private users = new Map<string, { socket: Socket; user: User }>();

  constructor(
    private readonly chatService: ChatService,
    private readonly usersService: UsersService,
    private readonly authService: AuthenticationService,
  ) {}

  private userSockets = new Map<string, Socket>();

  @UseGuards(AuthenticationGuard)
  @Roles(UserRole.USER)
  async handleConnection(@ConnectedSocket() client: Socket) {
    const token = client.handshake.headers.authorization;
    if (!token) throw new WsException("Unauthorized");

    const payload = await this.authService.verifyToken(token);
    const user = await this.usersService.findOneById(payload.sub);

    if (!user) throw new WsException("Unauthorized");
    this.users.set(client.id, { socket: client, user });
  }

  handleDisconnect(@ConnectedSocket() client: Socket): void {
    console.log("Disconnected");
    this.users.delete(client.id);
  }

  @Auth(AuthType.None)
  @UseGuards(AuthenticationGuard)
  @SubscribeMessage("message")
  @Roles(UserRole.USER)
  handleEvent(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: WsMessageDto,
  ): WsResponse<WsMessageDto> {
    return {
      event: "message",
      data: {
        senderId: payload.senderId,
        receiverId: payload.receiverId,
        message: payload.message,
      },
    };
  }
}
