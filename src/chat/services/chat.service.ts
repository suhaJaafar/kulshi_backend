import {
  BadRequestException,
  Injectable,
  Logger,
  UnauthorizedException,
} from "@nestjs/common";
import { Repository } from "typeorm";
import { ChatConversation } from "@app/entities/chat-conversation.entity";
import { InjectRepository } from "@nestjs/typeorm";
import { DbTransactionService } from "@app/services/db-transaction.service";
import { UsersService } from "@app/services/users.service";
import { Socket } from "socket.io";
import { ChatMessage } from "@app/entities/chat-message.entity";
import { StartConversationDto } from "@app/dto/start-conversation.dto";

@Injectable()
export class ChatService {
  private userSockets = new Map<string, Socket>();

  private readonly logger = new Logger(ChatService.name);
  constructor(
    @InjectRepository(ChatConversation)
    private readonly conversationRepo: Repository<ChatConversation>,
    @InjectRepository(ChatMessage)
    private readonly messageRepo: Repository<ChatMessage>,
    private readonly dbTransactionService: DbTransactionService,
    private readonly usersService: UsersService,
  ) {}

  async startConversation(
    dto: StartConversationDto,
    activeUser: ActiveUserData,
  ): Promise<ChatConversation> {
    const user = await this.usersService.findOneById(activeUser.sub);
    if (!user) throw new UnauthorizedException();

    const shopOwner = await this.usersService.findOneByShopId(dto.shopId);
    if (!shopOwner) throw new BadRequestException("Invalid shopId");

    if (user.id === shopOwner.id) {
      throw new BadRequestException("Cannot start conversation with yourself");
    }

    const conversation = await this.conversationRepo.findOne({
      where: {
        shopOwner: { id: shopOwner.id },
        user: { id: user.id },
      },
    });

    if (conversation) return conversation;

    const newConversation = ChatConversation.create({
      shopOwner,
      user,
    });
    return this.conversationRepo.save(newConversation);
  }
}
