import {
  Inject,
  Injectable,
  InternalServerErrorException,
  Logger,
  NotFoundException,
  UnauthorizedException,
} from "@nestjs/common";
import { CreateChatDto } from "./dto/create-chat.dto";
import { Repository } from "typeorm";
import { Chat } from "./entities/chat.entity";
import { InjectRepository } from "@nestjs/typeorm";
import { DbTransactionService } from "@app/services/db-transaction.service";
import { UsersService } from "@app/services/users.service";
import { Socket } from "socket.io";
import { WsException } from "@nestjs/websockets";
import { User } from "@app/entities/user.entity";
import { JwtService } from "@nestjs/jwt";
import { ConfigType } from "@nestjs/config";
import { jwtConfig as jwtConfiguration } from "@app/configs";
import { ActiveUser } from "@app/decorators";

@Injectable()
export class ChatService {
  private userSockets = new Map<string, Socket>();

  private readonly logger = new Logger(ChatService.name);
  constructor(
    @InjectRepository(Chat) private readonly chatRepository: Repository<Chat>,
    private readonly dbTransactionService: DbTransactionService,
    private readonly usersService: UsersService,
  ) {}

  async saveChat(createChatDto: CreateChatDto): Promise<Chat> {
    const chat = this.chatRepository.create(createChatDto);
    return this.chatRepository.save(chat);
  }

  async getChatsForUser(userId: string) {
    // return this.chatRepository.find({ where: { userId }, order: { createdAt: 'DESC' } });
  }


// async getUserFromSocket(socket: Socket, id: userId) {
//   let auth_token = socket.handshake.headers.authorization;
//   auth_token = auth_token?.split(' ')[1];

//   if (!auth_token) {
//       throw new WsException('Authorization token not provided.');
//   }

//   try {
//       if (!activeUser || !activeUser.sub) {
//           throw new WsException('Invalid or missing user information.');
//       }

//       // const user = await this.usersService.findOneById(activeUser.sub);
//       const user = await this.chatRepository.findOne({
//         where: { user: { id:  } },
//         // ...options,
//       });
//             if (!user) {
//           throw new WsException('User not found or invalid credentials.');
//       }

//       // return user;
//   } catch (error) {
//       throw new WsException(`Error fetching user: ${error.message}`);
//   }
// }


// async getUserFromAuthenticationToken(authToken: string): Promise<User> {
//   try {
//     const { sub } = await this.jwtService.verifyAsync(authToken, {
//       secret: this.jwtConfig.secret,
//       audience: this.jwtConfig.audience,
//       issuer: this.jwtConfig.issuer,
//     });

//     const user = await this.usersService.findOneById(sub);

//     if (!user) {
//       throw new UnauthorizedException('User not found');
//     }

//     return user;
//   } catch (err) {
//     this.logger.error(err);
//     throw new UnauthorizedException('Invalid token');
//   }
// }

// async getUserFromSocket(socket: Socket, authToken: string): Promise<User> {
//   try {
//     const user = await this.getUserFromAuthenticationToken(
//       authToken,
//     );

//     if (!user) {
//       throw new WsException('Invalid credentials.');
//     }

//     return user;
//   } catch (error) {
//     throw new WsException(`Error fetching user: ${error.message}`);
//   }
// }


// async getUserByToken(token: string): Promise<User | undefined> {
//   // Assuming your User entity has a field named 'token'
//   const user = await this.usersRepository.findOne({ token });

//   return user;
// }


// async createMessage(message: MessageDto, userId: string) {
//   const newMessage = new this.messageModel({...message, userId})
//   await newMessage.save
//  return newMessage
// }

// async getAllMessages() {
//  return this.chatRepository.find({ relations: ["user"] });
// }

// sendMessage(sender: string, recipient: string, message: string): void {
//   // Implement your logic to send a message to the recipient
//   // You can use this.userSockets to get the recipient's socket
//   const recipientSocket = this.userSockets.get(recipient);
//   if (recipientSocket) {
//     recipientSocket.emit('message', { sender, message });
//   }
// }

// // Method to associate a user with their WebSocket connection
// setUserSocket(userId: string, socket: Socket): void {
//   this.userSockets.set(userId, socket);
// }

// // Method to remove a user's WebSocket connection
// removeUserSocket(userId: string): void {
//   this.userSockets.delete(userId);
// }



// async createMessage(createChatDto: CreateChatDto, userId: string): Promise<Chat> {
//   const { message } = createChatDto;

//   try {
//     console.log('Creating message for user ID:', userId);

//     return await this.dbTransactionService.runInTransaction(async (queryRunner) => {
//       const user = await this.usersService.findOneById(userId);

//       if (!user) {
//         throw new NotFoundException(`User with ID ${userId} not found`);
//       }

//       const newChat = this.chatRepository.create({
//         message,
//         // receiverId,
//         user,
//       });

//       console.log('New chat:', newChat);

//       return await queryRunner.manager.save(newChat);
//     });
//   } catch (err) {
//     this.logger.error(err);
//     console.error('Error creating message:', err);
//     throw new InternalServerErrorException("Failed to create Chat");
//   }
// }



  // async getMessages(): Promise<Chat[]> {
  //   return await this.chatRepository.find({ relations: ["user"] });
  // }
}
