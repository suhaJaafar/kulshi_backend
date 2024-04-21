import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  InternalServerErrorException,
  Logger,
  NotAcceptableException,
  UnauthorizedException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { ChatConversation } from "@app/entities/chat-conversation.entity";
import { FindOneOptions, Raw, Repository } from "typeorm";
import { ChatMessage } from "@app/entities/chat-message.entity";
import { UsersService } from "@app/services/users.service";
import { getPaginationResult } from "@app/utils";
import { ShopsService } from "@app/services/shops.service";
import { ChatParticipantType } from "../../../common/enums/chat.enum";
import {
  CreateMediaMessage,
  CreateTextMessageDto,
} from "@app/dto/create-media.message";
import { CloudinaryService } from "@app/vendors/cloudinary";
import { KulImage } from "@app/entities/kul-image.entity";
import { ImageOwnerType } from "@app/enums";
import { validate } from "class-validator";
import { Errors } from "@app/constants";
import { ChatMessageDto } from "@app/dto/chat-message.dto";
import { GenericValidationError } from "@app/dto/validation-error.dto";
import {
  ChatConversationAsShopDto,
  ChatConversationAsUserDto,
  ChatConversationDto,
} from "@app/dto/chat-conversation.dto";
import {
  FindChatConversationsAsShopQueryDto,
  FindChatConversationsAsUserQueryDto,
} from "@app/dto/find-chat-conversations-query.dto";
import {
  ChatConversationDetailedAsShopDto,
  ChatConversationDetailedAsUserDto,
} from "@app/dto/chat-conversation-detailed.dto";

@Injectable()
export class ChatService {
  private readonly logger = new Logger(ChatService.name);

  constructor(
    @InjectRepository(ChatConversation)
    private readonly conversationRepo: Repository<ChatConversation>,
    @InjectRepository(ChatMessage)
    private readonly messageRepo: Repository<ChatMessage>,
    private readonly usersService: UsersService,
    private readonly shopsService: ShopsService,
    private readonly cloudinaryService: CloudinaryService,
  ) {}

  async findConversationByIdAsUser(
    id: number,
    activeUser: ActiveUserData,
  ): Promise<ChatConversationDetailedAsUserDto | null> {
    const conversation = await this.conversationRepo.findOne({
      select: ChatConversationDetailedAsUserDto.Select,
      relations: ChatConversationDetailedAsUserDto.Relations,
      where: {
        id,
        user: { id: activeUser.sub },
      },
    });
    if (!conversation) return null;
    return ChatConversationDetailedAsUserDto.fromEntity(conversation);
  }

  async findConversationByIdAsShop(
    id: number,
    activeUser: ActiveUserData,
  ): Promise<ChatConversationDetailedAsShopDto | null> {
    const conversation = await this.conversationRepo.findOne({
      select: ChatConversationDetailedAsShopDto.Select,
      relations: ChatConversationDetailedAsShopDto.Relations,
      where: {
        id,
        shop: { user: { id: activeUser.sub } },
      },
    });
    if (!conversation) return null;
    return ChatConversationDetailedAsShopDto.fromEntity(conversation);
  }

  async findConversationById(
    id: number,
    activeUser: ActiveUserData,
  ): Promise<ChatConversation | null> {
    const commonOptions: FindOneOptions<ChatConversation> = {
      select: {
        user: {
          givenName: true,
          familyName: true,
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
        messages: { image: true },
        user: { image: true },
        shop: { images: true },
      },
      order: {
        messages: {
          createdAt: "ASC",
        },
      },
    };

    const conversationAsUser = await this.conversationRepo.findOne({
      ...commonOptions,
      where: {
        id,
        user: { id: activeUser.sub },
      },
    });
    if (conversationAsUser) return conversationAsUser;

    const conversationAsShop = await this.conversationRepo.findOne({
      ...commonOptions,
      where: {
        id,
        shop: { user: { id: activeUser.sub } },
      },
    });
    if (conversationAsShop) return conversationAsShop;

    return null;
  }

  async createConversation(
    activeUser: ActiveUserData,
    shopId: string,
  ): Promise<ChatConversationDto> {
    const [user, shop] = await Promise.all([
      this.usersService.findOneById(activeUser.sub),
      this.shopsService.findOneById(shopId, {
        relations: { user: true },
      }),
    ]);
    if (!user) throw new UnauthorizedException();
    if (!shop) throw new NotAcceptableException("Shop not found");
    if (!shop.user) throw new NotAcceptableException("Invalid shop");
    if (user.id === shop.user.id) {
      throw new NotAcceptableException("You cannot chat with yourself");
    }

    const newConversation = await this.conversationRepo.save(
      ChatConversation.create({ user, shop }),
    );
    return {
      id: newConversation.id,
      updatedAt: newConversation.updatedAt,
      closedBy: newConversation.closedBy,
      totalMessages: 0,
    };
  }

  async findAllChatConversationsAsUser(
    activeUser: ActiveUserData,
    params: FindChatConversationsAsUserQueryDto,
  ): Promise<FindManyResponse<ChatConversationAsUserDto>> {
    const { offset = 0, limit = 10 } = params;
    const [data, total] = await getPaginationResult<ChatConversation>({
      repo: this.conversationRepo,
      select: ChatConversationAsUserDto.Select,
      params,
      queryFields: ["id"],
      filters: {
        user: activeUser.sub,
      },
      customQuery: (query) => {
        query
          .leftJoin(`shop.images`, "cover", "cover.id = shop.coverId")
          .addSelect(["cover.id", "cover.url", "cover.alt"]);
      },
    });

    return {
      data: data.map(ChatConversationAsUserDto.fromEntity),
      total,
      offset,
      limit,
    };
  }

  async findAllChatConversationsAsShop(
    activeUser: ActiveUserData,
    params: FindChatConversationsAsShopQueryDto,
  ): Promise<FindManyResponse<ChatConversationAsShopDto>> {
    const { offset = 0, limit = 10 } = params;
    const shop = await this.shopsService.findOneByUserId(activeUser.sub);
    if (!shop) throw new UnauthorizedException();
    const [data, total] = await getPaginationResult<ChatConversation>({
      repo: this.conversationRepo,
      select: ChatConversationAsShopDto.Select,
      params,
      queryFields: ["id"],
      filters: {
        shop: shop.id,
      },
      customQuery: (query) => {
        query.andWhere(
          `"${query.alias}"."closedBy" IS DISTINCT FROM :closedBy`,
          { closedBy: ChatParticipantType.Shop },
        );
      },
    });

    return {
      data: data.map(ChatConversationAsShopDto.fromEntity),
      total,
      offset,
      limit,
    };
  }

  async findConversationWithShop(
    activeUser: ActiveUserData,
    shopId: string,
  ): Promise<ChatConversationDto | null> {
    const openConversation = await this.conversationRepo.findOne({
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
    const totalMessages = await this.messageRepo.count({
      where: { conversation: { id: openConversation.id } },
    });

    return {
      id: openConversation.id,
      updatedAt: openConversation.updatedAt,
      closedBy: openConversation.closedBy,
      totalMessages,
    };
  }

  async deleteConversation(id: number, activeUser: ActiveUserData) {
    const conversation = await this.conversationRepo.findOne({
      where: { id },
      relations: { user: true, shop: { user: true } },
    });
    if (!conversation)
      throw new BadRequestException(
        GenericValidationError.errorFrom({
          property: "id",
          message: "Conversation not found",
        }),
      );

    switch (true) {
      case activeUser.sub === conversation.user?.id:
        if (!conversation.closedBy) {
          conversation.closedBy = ChatParticipantType.User;
          await this.conversationRepo.save(conversation);
        } else if (conversation.closedBy === ChatParticipantType.Shop) {
          await this.conversationRepo.delete({ id });
        } else {
          throw new NotAcceptableException("Conversation already deleted");
        }
        break;
      case activeUser.sub === conversation.shop?.user?.id:
        if (!conversation.closedBy) {
          conversation.closedBy = ChatParticipantType.Shop;
          await this.conversationRepo.save(conversation);
        } else if (conversation.closedBy === ChatParticipantType.User) {
          await this.conversationRepo.delete({ id });
        } else {
          throw new NotAcceptableException("Conversation already deleted");
        }
        break;
      default:
        throw new ForbiddenException();
    }
  }

  async createTextMessage(
    conversationId: number,
    dto: CreateTextMessageDto,
    activeUser: ActiveUserData,
  ): Promise<ChatMessageDto> {
    const errors = await validate(dto);
    if (errors.length) {
      throw new BadRequestException(
        GenericValidationError.errorFrom(errors as any),
      );
    }

    const chatMessage = await this.verifyAndMakeMessage(
      conversationId,
      activeUser,
    );

    chatMessage.content = dto.content;

    const {
      conversation: _conversation,
      user: _user,
      shop: _shop,
      ...newMessage
    } = await this.messageRepo.save(chatMessage);
    return newMessage;
  }

  async createMediaMessage(
    conversationId: number,
    dto: CreateMediaMessage,
    activeUser: ActiveUserData,
  ): Promise<ChatMessageDto> {
    const errors = await validate(dto);
    if (errors.length)
      throw new BadRequestException(
        GenericValidationError.errorFrom(errors as any),
      );
    // TODO: Implement file validation
    // const filePipe = new ParseFileGenericPipe();
    // await filePipe.transform(dto.file);

    const chatMessage = await this.verifyAndMakeMessage(
      conversationId,
      activeUser,
    );

    let uploadedImage: CloudinaryResponse | undefined;
    try {
      // Attempt to upload the image
      uploadedImage = await this.cloudinaryService.uploadFile(dto.file!);
      chatMessage.image = KulImage.create({
        ownerType: ImageOwnerType.Chat,
        url: uploadedImage.url,
        publicId: uploadedImage.publicId,
      });
      const {
        conversation: _conversation,
        user: _user,
        shop: _shop,
        ...newMessage
      } = await this.messageRepo.save(chatMessage);
      return newMessage;
    } catch (error) {
      this.logger.error(error);
      if (uploadedImage) {
        await this.cloudinaryService.deleteFile(uploadedImage.publicId);
      }
      throw new InternalServerErrorException("Failed to upload images");
    }
  }

  private async verifyAndMakeMessage(
    conversationId: number,
    activeUser: ActiveUserData,
  ): Promise<ChatMessage> {
    if (typeof conversationId !== "number")
      throw new BadRequestException(
        GenericValidationError.errorFrom({
          property: "conversationId",
          message: Errors.MissingOrInvalidConversationID,
        }),
      );
    const sender = await this.usersService.findOneById(activeUser.sub, {
      relations: { shop: true },
    });
    // Couldn't find the user
    if (!sender) throw new UnauthorizedException();

    const conversation = await this.conversationRepo.findOne({
      where: { id: conversationId },
      relations: { user: true, shop: true },
    });
    // Couldn't find the conversation
    if (!conversation)
      throw new BadRequestException(
        GenericValidationError.errorFrom({
          property: "conversationId",
          message: "Conversation not found",
        }),
      );

    // Conversation is already closed or one of the participants is no longer available (i.e. deleted)
    const { user, shop } = conversation;
    if (conversation.closedBy || !(user && shop)) {
      throw new NotAcceptableException("Conversation is closed");
    }

    // The sender is the shop's client
    if (sender.id === user.id) {
      return ChatMessage.create({
        conversation,
        user,
        participantType: ChatParticipantType.User,
      });
    }
    // The sender is the shop owner
    else if (sender.shop?.id === shop.id) {
      return ChatMessage.create({
        conversation,
        shop,
        participantType: ChatParticipantType.Shop,
      });
    }
    // The sender is not in the conversation
    else throw new ForbiddenException();
  }
}
