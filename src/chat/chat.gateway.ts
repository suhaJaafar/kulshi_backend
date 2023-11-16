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
import { ActiveUser, Auth, Roles } from "@app/decorators";
import { WebSocketAuthenticationGuard } from "src/common/guards/websocket-authentication.guard";
import { ApiUnauthorizedResponse } from "@nestjs/swagger";
import { AuthType, UserRole } from "@app/enums";


@UseGuards(WebSocketAuthenticationGuard)
@Auth(AuthType.Cookie, AuthType.Bearer)
@Roles(UserRole.USER)
@WebSocketGateway({
  cors: {
    origin: "wss://localhost:3001",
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

  async handleConnection(socket: Socket, @ActiveUser() activeUser: ActiveUserData) {
    try {
      console.log('Authorization Header:', socket.handshake.headers.authorization);
      console.log('activeUser:', activeUser);
      const user = await this.chatService.getUserFromSocket(socket, activeUser);
      console.log('user:', user);
    } catch (error) {
      console.error('Error during handleConnection:', error);
      throw new WsException(`Error during handleConnection: ${error.message}`);
    }
  }

  // async handleConnection(socket: Socket, authToken: string) {
  //   try {
  //     // Fetch user information using the token from ActiveUser
  //     const user = await this.chatService.getUserFromSocket(socket, authToken);

  //     // Do something with the user information
  //     console.log('user:', user);
  //   } catch (error) {
  //     console.error('Error during handleConnection:', error);
  //     throw new WsException(`Error during handleConnection: ${error.message}`);
  //   }
  // }
  
  

// @SubscribeMessage('message')
// async listenForMessages(payload: CreateChatDto, @ConnectedSocket() socket: Socket, @ActiveUser() activeUser: ActiveUserData) {

//     const user = await this.chatService.getUserFromSocket(socket, activeUser)
//     const chatDto: CreateChatDto = { ...payload };

//     if (!user) {
//       throw new NotFoundException(`User with ID not found`);
//     }
//     const chat = await this.chatService.createMessage(chatDto, user.id);
//     // Add some logging for debugging
//     console.log('activeUser:', activeUser);
//     console.log('user:', user);
//     this.server.sockets.emit('message', {
//         payload,
//         user
//     });
// }

    // @SubscribeMessage('get_all_messages')
    // async getAllMessages(@ConnectedSocket() socket: Socket, @ActiveUser() activeUser: ActiveUserData) {

    //     await this.chatService.getUserFromSocket(socket, activeUser)
    //     const messages = await this.chatService.getAllMessages()

    //     this.server.sockets.emit('receive_message', messages);

    //     return messages
    // }


  // @UseGuards(WebSocketAuthenticationGuard)
//   @SubscribeMessage('message')
//   async handleMessage(
//     @ConnectedSocket() client: Socket,
//     payload: CreateChatDto,
//   ): Promise<void> {
//     try {
//       const sender = await this.usersService.findOneById(payload.senderId);
//       const receiver = await this.usersService.findOneById(payload.receiverId);

//       if (!sender || !receiver) {
//         throw new NotFoundException('Sender or receiver not found');
//       }

      // const chatDto: CreateChatDto = { ...payload };
      // const chat = await this.chatService.createMessage(chatDto);

//       // Emit the message to the sender and receiver only
//       client.to(`user_${sender.id}`).to(`user_${receiver.id}`).emit('message', chat);
//     } catch (error) {
//       // Handle the error here
//       console.error(error);

//       // Send an error message to the client or handle it in another way
//       client.emit('error', { message: 'An error occurred during message handling.' });
//     }
//   }

// @SubscribeMessage('logout')
//   async handleLogout(
//     @ConnectedSocket() client: Socket,
//     payload: any, // You can define a type for the payload if needed
//   ): Promise<void> {
//     // Perform logout-related actions on the client side
//     console.log(`Received logout message for user ${payload.userId}`);
//     // For example, close the WebSocket connection if needed
//     client.disconnect();
//   }
}
