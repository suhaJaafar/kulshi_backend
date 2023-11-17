import {
  WebSocketGateway,
  SubscribeMessage,
  WebSocketServer,
  ConnectedSocket,
  OnGatewayConnection,
  MessageBody,
  WsException,
} from "@nestjs/websockets";
import { ChatService } from "./chat.service";
import { CreateChatDto } from "./dto/create-chat.dto";
import { Server, Socket } from "socket.io";
import { UsersService } from "@app/services/users.service";
import { Logger, NotFoundException, UseGuards } from "@nestjs/common";
import { Auth, Roles } from "@app/decorators";
import { WebSocketAuthenticationGuard } from "src/common/guards/websocket-authentication.guard";
import { AuthType, UserRole } from "@app/enums";


@UseGuards(WebSocketAuthenticationGuard)
@Auth(AuthType.Cookie, AuthType.Bearer)
@Roles(UserRole.USER)
@WebSocketGateway({
  cors: {
    origin: "*",
    methods: ["GET", "POST"],
    transports: ['websocket', 'polling'],
    credentials: true
  },
  allowEIO3: true
})

export class ChatGateway implements OnGatewayConnection {
  @WebSocketServer()
  server: Server;
  private logger: Logger = new Logger('ChatGateway');

  constructor(
    private readonly chatService: ChatService,
    private readonly usersService: UsersService,
  ) {}
  private userSockets = new Map<string, Socket>();

  handleConnection(client: Socket, ...args: any[]) {
    const userSub = client.handshake.headers.authorization?.split(' ')[1];
    client.data = { user: { sub: userSub } };
    if (userSub) {
      this.userSockets.set(userSub, client);
    }    
    console.log(userSub);
  }

  // handleDisconnect(client: Socket) {
  //   const userSub = client.data.user?.sub;
  //   if (userSub) {
  //     this.userSockets.delete(userSub);
  //   }
  // }

  @SubscribeMessage('sendChat')
  handleSendChat(client: Socket, payload: CreateChatDto) {
  const { senderId, receiverId, message } = payload;
  const receiverSocket = this.userSockets.get(receiverId);
  if (receiverSocket) {
    receiverSocket.emit('newChat', { message, senderId: senderId });
  } else {
    // Handle case where the receiver is not online
  }
  this.chatService.saveChat(payload);
}

@SubscribeMessage('getChats')
handleGetChats(client: Socket, payload: { userId: string }) {
  const chats = this.chatService.getChatsForUser(payload.userId);
  client.emit('chats', chats);
}
}
