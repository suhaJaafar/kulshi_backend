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
  const { userId, receiverId, message } = payload;

  // You may want to perform additional validation or authorization here

  const receiverSocket = this.userSockets.get(receiverId);

  if (receiverSocket) {
    // Send the message to the specific user
    receiverSocket.emit('newChat', { message, senderId: userId });
  } else {
    // Handle case where the receiver is not online
  }

  // Save the chat in the database
  this.chatService.saveChat(payload);
}

@SubscribeMessage('getChats')
handleGetChats(client: Socket, payload: { userId: string }) {
  const chats = this.chatService.getChatsForUser(payload.userId);
  client.emit('chats', chats);
}


  // @SubscribeMessage('message')
  // handleMessage(
  //   @MessageBody() data: { sender: string; recipient: string; message: string },
  //   client: Socket,
  // ): void {
  //   // Handle incoming messages
  //   // Check if the recipient is online and send the message
  //   const { sender, recipient, message } = data;
  //   this.chatService.sendMessage(sender, recipient, message);
  // }
  

  // async handleConnection(socket: Socket) {
  //   try {
  //     // Retrieve the authorization token from the headers
  //     const auth_token = socket.handshake.headers.authorization?.split(' ')[1];
  
  //     // Fetch user information using the token
  //     const user = await this.usersService.getUserByToken(auth_token);
  
  //     if (!user) {
  //       throw new WsException('Invalid credentials.');
  //     }
  
  //     // Attach user information to the socket for later use
  //     socket['user'] = user;
  
  //     // Do something with the user information
  //     console.log('user:', user);
  //   } catch (error) {
  //     console.error('Error during handleConnection:', error);
  //     throw new WsException(`Error during handleConnection: ${error.message}`);
  //   }
  // }
  


//   @SubscribeMessage('messagenew')
// async listenForMessages(payload: CreateChatDto, @ConnectedSocket() client: Socket) {
//   try {
//     const user = client.handshake.headers.authorization?.split(' ')[1];
//     console.log(user);
//     if (!user) {
//       throw new NotFoundException(`User not found`);
//     }

//     const chatDto: CreateChatDto = { ...payload };

//     // Determine the recipient's user ID based on your application logic
//     const recipientUserId = chatDto.receiverId;

//     // Retrieve the recipient's socket from the mapping
//     const recipientSocket = this.userSockets.get(recipientUserId);

//     if (recipientSocket) {
//       // Emit the message to the specific user
//       recipientSocket.emit('messagenew', {
//         payload: {
//           message: chatDto.message,
//           receiverId: chatDto.receiverId,
//           // Include other properties from the chatDto as needed
//         },
//         user,
//       });
//     }
//   } catch (error) {
//     console.error('Error during listenForMessages:', error);
//     throw new WsException(`Error during listenForMessages: ${error.message}`);
//   }
// }

  
  

    // @SubscribeMessage('get_all_messages')
    // async getAllMessages(@ConnectedSocket() socket: Socket, @ActiveUser() activeUser: ActiveUserData) {

    //     await this.chatService.getUserFromSocket(socket, activeUser)
    //     const messages = await this.chatService.getAllMessages()

    //     this.server.sockets.emit('receive_message', messages);

    //     return messages
    // }


  // // @UseGuards(WebSocketAuthenticationGuard)
  // @SubscribeMessage('messagenew')
  // async handleMessage(
  //   @ConnectedSocket() client: Socket,
  //   payload: CreateChatDto,
  // ): Promise<void> {
  //   try {
  //     const sender = await this.usersService.findOneById(payload.senderId);
  //     const receiver = await this.usersService.findOneById(payload.receiverId);

  //     if (!sender || !receiver) {
  //       throw new NotFoundException('Sender or receiver not found');
  //     }

  //     const chatDto: CreateChatDto = { ...payload };
  //     const chat = await this.chatService.createMessage(chatDto);

  //     // Emit the message to the sender and receiver only
  //     client.to(`user_${sender.id}`).to(`user_${receiver.id}`).emit('message', chat);
  //   } catch (error) {
  //     // Handle the error here
  //     console.error(error);

  //     // Send an error message to the client or handle it in another way
  //     client.emit('error', { message: 'An error occurred during message handling.' });
  //   }
  // }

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
