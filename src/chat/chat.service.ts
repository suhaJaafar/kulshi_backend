import {
  Injectable,
  InternalServerErrorException,
  Logger,
  NotFoundException,
} from "@nestjs/common";
import { CreateChatDto } from "./dto/create-chat.dto";
import { Repository } from "typeorm";
import { Chat } from "./entities/chat.entity";
import { InjectRepository } from "@nestjs/typeorm";
import { DbTransactionService } from "@app/services/db-transaction.service";
import { UsersService } from "@app/services/users.service";

@Injectable()
export class ChatService {
  private readonly logger = new Logger(ChatService.name);
  constructor(
    @InjectRepository(Chat) private readonly chatRepository: Repository<Chat>,
    private readonly dbTransactionService: DbTransactionService,
    private readonly usersService: UsersService,
  ) {}

  async createMessage(createChatDto: CreateChatDto): Promise<Chat> {
    const { message, senderId, receiverId } = createChatDto;
    const sender = await this.usersService.findOneById(senderId);
    const receiver = await this.usersService.findOneById(receiverId);

    if (!sender || !receiver) {
      throw new NotFoundException("Sender or receiver not found");
    }

    try {
      return await this.dbTransactionService.runInTransaction(
        async (queryRunner) => {
          const newChat = this.chatRepository.create({
            message,
            sender,
            receiver,
          });
          return await queryRunner.manager.save(newChat);
        },
      );
    } catch (err) {
      this.logger.error(err);
      throw new InternalServerErrorException("Failed to create Chat");
    }
  }

  async getMessages(): Promise<Chat[]> {
    return await this.chatRepository.find({ relations: ["user"] });
  }
}
