import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { ChatConversation } from "@app/entities/chat-conversation.entity";
import { Raw, Repository } from "typeorm";
import { ChatMessage } from "@app/entities/chat-message.entity";
import { UsersService } from "@app/services/users.service";
import { EventsGateway } from "../../events.gateway";
import { FindChatConversationsQueryDto } from "@app/dto/find-chat-conversations-query.dto";
import { getPaginationResult } from "@app/utils";
import { DbTransactionService } from "@app/services/db-transaction.service";
import { ShopsService } from "@app/services/shops.service";
import { ChatParticipantType } from "../../../common/enums/chat.enum";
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
    private readonly chatGateway: EventsGateway,
    private readonly dbTransactionService: DbTransactionService,
  ) {}

  findConversationById(
    id: number,
    activeUser: ActiveUserData,
  ): Promise<ChatConversation | null> {
    return this.conversationRepo.findOne({
      loadEagerRelations: false,
      where: {
        id,
        user: { id: activeUser.sub },
      },
      select: {
        user: {
          displayName: true,
        },
        shop: {
          id: true,
          name: true,
          bio: true,
          images: true,
          coverId: true,
        },
      },
      relations: {
        messages: true,
        user: true,
        shop: { images: true },
      },
    });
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
        relations: { user: true },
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
        user: activeUser.sub,
      },
      customQuery: (query) => {
        query.andWhere(
          `"${query.alias}"."closedBy" IS DISTINCT FROM :closedBy`,
          {
            closedBy: ChatParticipantType.User,
          },
        );
        // Join shop entity
        query.innerJoinAndSelect(`${query.alias}.shop`, "shop");
        // Join shop images entities
        query.innerJoinAndSelect("shop.images", "shopImages");
      },
    });

    return { data, total, offset, limit };
  }

  async findAllChatConversationsAsShop(
    activeUser: ActiveUserData,
    params: FindChatConversationsQueryDto,
  ): Promise<FindManyResponse<ChatConversation>> {
    const { offset = 0, limit = 10 } = params;
    const shop = await this.shopsService.findOneByUserId(activeUser.sub);
    if (!shop) throw new UnauthorizedException();
    const [data, total] = await getPaginationResult<ChatConversation>({
      repo: this.conversationRepo,
      params,
      queryFields: ["id"],
      filters: {
        shop: shop.id,
      },
      customQuery: (query) => {
        query.andWhere(
          `"${query.alias}"."closedBy" IS DISTINCT FROM :closedBy`,
          {
            closedBy: ChatParticipantType.Shop,
          },
        );
      },
    });

    return { data, total, offset, limit };
  }

  async findConversationWithShop(
    activeUser: ActiveUserData,
    shopId: string,
  ): Promise<ChatConversationMinimalDto | null> {
    const openConversation = await this.conversationRepo.findOne({
      loadEagerRelations: false,
      relations: { shop: true },
      where: {
        shop: { id: shopId },
        user: { id: activeUser.sub },
        closedBy: Raw(
          (alias) => `${alias} IS DISTINCT FROM '${ChatParticipantType.User}'`,
        ),
      },
    });
    if (!openConversation) return null;

    return {
      id: openConversation.id,
      createdAt: openConversation.createdAt,
      updatedAt: openConversation.updatedAt,
      closedBy: openConversation.closedBy,
      shop: openConversation.shop,
    };
  }

  async deleteConversation(id: number, activeUser: ActiveUserData) {
    const conversation = await this.conversationRepo.findOne({
      where: { id },
      relations: { user: true, shop: { user: true } },
    });
    if (!conversation) throw new BadRequestException("Conversation not found");

    switch (true) {
      case activeUser.sub === conversation.user?.id:
        if (!conversation.closedBy) {
          conversation.closedBy = ChatParticipantType.User;
          await this.conversationRepo.save(conversation);
        } else if (conversation.closedBy === ChatParticipantType.Shop) {
          await this.conversationRepo.delete({ id });
        } else {
          throw new BadRequestException("Conversation already deleted");
        }
        break;
      case activeUser.sub === conversation.shop?.user?.id:
        if (!conversation.closedBy) {
          conversation.closedBy = ChatParticipantType.Shop;
          await this.conversationRepo.save(conversation);
        } else if (conversation.closedBy === ChatParticipantType.User) {
          await this.conversationRepo.delete({ id });
        } else {
          throw new BadRequestException("Conversation already deleted");
        }
        break;
      default:
        throw new ForbiddenException();
    }
  }
}
