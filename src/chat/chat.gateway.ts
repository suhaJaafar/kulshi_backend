import {
  WebSocketGateway,
  SubscribeMessage,
  WebSocketServer,
  ConnectedSocket,
} from "@nestjs/websockets";
import { ChatService } from "./chat.service";
import { CreateChatDto } from "./dto/create-chat.dto";
import { Server, Socket } from "socket.io";
import { UsersService } from "@app/services/users.service";
import { NotFoundException, UseGuards } from "@nestjs/common";
import { WebSocketAuthenticationGuard } from "src/common/guards/websocket-authentication.guard";

@WebSocketGateway({
  cors: {
    origin: "*",
  },
})
@UseGuards(WebSocketAuthenticationGuard)
export class ChatGateway {
  @WebSocketServer()
  server: Server;

  constructor(
    private readonly chatService: ChatService,
    private readonly usersService: UsersService,
  ) {}

  @SubscribeMessage("message")
  async handleMessage(
    @ConnectedSocket() client: Socket,
    payload: CreateChatDto,
  ): Promise<void> {
    const sender = await this.usersService.findOneById(payload.senderId);
    const receiver = await this.usersService.findOneById(payload.receiverId);

    if (!sender || !receiver) {
      throw new NotFoundException("Sender or receiver not found");
    }
    const chatDto: CreateChatDto = { ...payload };
    const chat = await this.chatService.createMessage(chatDto);
    client
      .to(`user_${sender.id}`)
      .to(`user_${receiver.id}`)
      .emit("message", chat);
  }
}
