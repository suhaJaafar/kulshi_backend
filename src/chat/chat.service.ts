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
import { ActiveUser } from "@app/decorators";
// import { AuthenticationService } from "@app/services/authentication.service";
import { JwtService } from "@nestjs/jwt";
import { ConfigType } from "@nestjs/config";
import { jwtConfig as jwtConfiguration } from "@app/configs";

@Injectable()
export class ChatService {
  private readonly logger = new Logger(ChatService.name);
  constructor(
    @InjectRepository(Chat) private readonly chatRepository: Repository<Chat>,
    // @Inject(jwtConfiguration.KEY)
    // private readonly jwtConfig: ConfigType<typeof jwtConfiguration>,
    private readonly dbTransactionService: DbTransactionService,
    private readonly usersService: UsersService,
    // private readonly authService: AuthenticationService,
    // private readonly jwtService: JwtService,


  ) {}

  async getUserFromSocket(socket: Socket, @ActiveUser() activeUser: ActiveUserData) {
    let auth_token = socket.handshake.headers.authorization;
    auth_token = auth_token?.split(' ')[1];

    if (!auth_token) {
        throw new WsException('Authorization token not provided.');
    }

    try {
        if (!activeUser || !activeUser.sub) {
            throw new WsException('Invalid or missing user information.');
        }

        const user = await this.usersService.findOneById(activeUser.sub);

        if (!user) {
            throw new WsException('User not found or invalid credentials.');
        }

        return user;
    } catch (error) {
        throw new WsException(`Error fetching user: ${error.message}`);
    }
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
async getAllMessages() {
 return this.chatRepository.find({ relations: ["user"] });
}


async createMessage(createChatDto: CreateChatDto, userId: string): Promise<Chat> {
  const { message } = createChatDto;

  try {
    return await this.dbTransactionService.runInTransaction(async (queryRunner) => {
      // const user = await queryRunner.manager.findOne(User, userId);
      const user = await this.usersService.findOneById(userId);

      if (!user) {
        throw new NotFoundException(`User with ID ${userId} not found`);
      }

      const newChat = this.chatRepository.create({
        message,
        user,
      });

      return await queryRunner.manager.save(newChat);
    });
  } catch (err) {
    this.logger.error(err);
    throw new InternalServerErrorException("Failed to create Chat");
  }
}


  // async getMessages(): Promise<Chat[]> {
  //   return await this.chatRepository.find({ relations: ["user"] });
  // }
}
