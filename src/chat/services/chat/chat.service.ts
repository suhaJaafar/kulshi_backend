import {
  BadRequestException,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import { CreateMessageDto } from "@app/dto/create-message.dto";
import { InjectRepository } from "@nestjs/typeorm";
import { ChatConversation } from "@app/entities/chat-conversation.entity";
import { IsNull, Not, Repository } from "typeorm";
import { ChatMessage } from "@app/entities/chat-message.entity";
import { UsersService } from "@app/services/users.service";
import { ChatGateway } from "../../chat.gateway";
import { FindChatConversationsQueryDto } from "@app/dto/find-chat-conversations-query.dto";
import { getPaginationResult } from "@app/utils";
import { DbTransactionService } from "@app/services/db-transaction.service";
import { Shop } from "@app/entities/shop.entity";
import { ShopsService } from "@app/services/shops.service";
import { ChatParticipant } from "../../../common/enums/chat.enum";
import { ChatConversationMinimalDto } from "@app/dto/chat-conversation.dto";

@Injectable()
export class ChatService {
  constructor(
    @InjectRepository(ChatConversation)
    private readonly conversationRepo: Repository<ChatConversation>,
    @InjectRepository(ChatMessage)
    private readonly messageRepo: Repository<ChatMessage>,
    private readonly usersService: UsersService,
    private readonly shopsService: ShopsService,
    private readonly chatGateway: ChatGateway,
    private readonly dbTransactionService: DbTransactionService,
  ) {}

  async createMessageAsUser(
    conversationId: number,
    dto: CreateMessageDto,
    activeUser: ActiveUserData,
  ): Promise<ChatMessage> {
    const user = await this.usersService.findOneById(activeUser.sub);
    if (!user) throw new UnauthorizedException();

    const conversation = await this.conversationRepo.findOne({
      where: {
        id: conversationId,
        user: { id: activeUser.sub },
      },
    });
    if (!conversation) throw new BadRequestException("Conversation not found");

    const newMessage = ChatMessage.create({
      message: dto.message,
      sender: ChatParticipant.User,
      conversation,
    });
    return this.messageRepo.save(newMessage);
  }

  async createMessageAsShop(
    conversationId: number,
    dto: CreateMessageDto,
    activeUser: ActiveUserData,
  ): Promise<ChatMessage> {
    const shop = await this.shopsService.findOneById(activeUser.sub);
    if (!shop) throw new UnauthorizedException();

    const conversation = await this.conversationRepo.findOne({
      where: {
        id: conversationId,
        shop: { user: { id: activeUser.sub } },
      },
    });
    if (!conversation) throw new BadRequestException("Conversation not found");

    const newMessage = ChatMessage.create({
      message: dto.message,
      sender: ChatParticipant.Shop,
      conversation,
    });
    return this.messageRepo.save(newMessage);
  }

  async createConversation(
    activeUser: ActiveUserData,
    shopId: string,
  ): Promise<ChatConversationMinimalDto> {
    const [user, shop] = await Promise.all([
      this.usersService.findOneById(activeUser.sub, {
        loadEagerRelations: false,
      }),
      this.shopsService.findOneById(shopId, {
        loadEagerRelations: false,
        relations: {
          user: true,
        },
      }),
    ]);
    if (!user) throw new UnauthorizedException();
    if (!shop) throw new BadRequestException("Shop not found");
    if (!shop.user) throw new BadRequestException("Invalid shop");
    if (user.id === shop.user.id) {
      throw new BadRequestException("You cannot chat with yourself");
    }

    const newConversation = await this.conversationRepo.save(
      ChatConversation.create({ user, shop }),
    );
    return {
      id: newConversation.id,
      createdAt: newConversation.createdAt,
      updatedAt: newConversation.updatedAt,
      closedBy: newConversation.closedBy,
      shop: newConversation.shop,
    };
  }

  findMessageById(id: number) {
    return this.messageRepo.findOne({ where: { id } });
  }

  async findAllChatConversationsAsUser(
    activeUser: ActiveUserData,
    params: FindChatConversationsQueryDto,
  ): Promise<FindManyResponse<ChatConversation>> {
    const { offset = 0, limit = 10 } = params;
    const [data, total] = await getPaginationResult<ChatConversation>({
      repo: this.conversationRepo,
      params,
      queryFields: ["id"],
      filters: {
        user: { id: activeUser.sub },
        closedBy: Not(ChatParticipant.User),
      },
    });

    return { data, total, offset, limit };
  }

  async findAllChatConversationsAsShop(
    activeUser: ActiveUserData,
    params: FindChatConversationsQueryDto,
  ): Promise<FindManyResponse<ChatConversation>> {
    const { offset = 0, limit = 10 } = params;
    const [data, total] = await getPaginationResult<ChatConversation>({
      repo: this.conversationRepo,
      params,
      queryFields: ["id"],
      filters: {
        shop: { user: { id: activeUser.sub } },
        closedBy: Not(ChatParticipant.Shop),
      },
    });

    return { data, total, offset, limit };
  }

  async findConversationWithShop(
    activeUser: ActiveUserData,
    shopId: string,
  ): Promise<ChatConversationMinimalDto | null> {
    try {
      return await this.dbTransactionService.runInTransaction(
        async (runner) => {
          const openConversation = await runner.manager.findOneOrFail(
            ChatConversation,
            {
              where: {
                shop: { id: shopId },
                user: { id: activeUser.sub },
                closedBy: IsNull(),
              },
              loadEagerRelations: false,
            },
          );
          const shop = await runner.manager.findOneOrFail(Shop, {
            where: { id: shopId },
            loadEagerRelations: false,
          });
          return {
            id: openConversation.id,
            createdAt: openConversation.createdAt,
            updatedAt: openConversation.updatedAt,
            closedBy: openConversation.closedBy,
            shop,
          };
        },
      );
    } catch (e) {
      return Promise.resolve(null);
    }
  }

  async deleteMessageById(activeUser: ActiveUserData, id: number) {
    await this.messageRepo.update(
      {
        id,
        author: { id: activeUser.sub },
      },
      { deletedAt: new Date() },
    );
  }

  async deleteConversation(id: number, activeUser: ActiveUserData) {
    const conversationAsUser = await this.conversationRepo.findOne({
      where: {
        id,
        user: { id: activeUser.sub },
      },
    });
    if (conversationAsUser) {
      if (conversationAsUser.closedBy === null) {
        conversationAsUser.closedBy = ChatParticipant.User;
        await this.conversationRepo.save(conversationAsUser);
      } else if (conversationAsUser.closedBy === ChatParticipant.Shop) {
        await this.conversationRepo.delete({ id });
      } else {
        throw new BadRequestException("Conversation already deleted");
      }
    } else {
      const conversationAsShop = await this.conversationRepo.findOne({
        where: {
          id,
          shop: { user: { id: activeUser.sub } },
        },
      });
      if (!conversationAsShop) {
        throw new BadRequestException("Conversation not found");
      }
      if (conversationAsShop.closedBy === null) {
        conversationAsShop.closedBy = ChatParticipant.Shop;
        await this.conversationRepo.save(conversationAsShop);
      } else if (conversationAsShop.closedBy === ChatParticipant.User) {
        await this.conversationRepo.delete({ id });
      } else {
        throw new BadRequestException("Conversation already deleted");
      }
    }
  }
}
