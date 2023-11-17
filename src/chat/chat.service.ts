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
}
