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
import { Raw, Repository } from "typeorm";
import { ChatMessage } from "@app/entities/chat-message.entity";
import { UsersService } from "@app/services/users.service";
import { getPaginationResult } from "@app/utils";
import { ShopsService } from "@app/services/shops.service";
import {
  ChatParticipantType,
  ImageOwnerType,
  OrderStatusTypes,
  ValidationConstraint,
  ValidationPropertyPlace,
} from "@app/enums";
import {
  CreateMediaMessage,
  CreateTextMessageDto,
} from "@app/dto/create-media.message";
import { CloudinaryService } from "@app/vendors/cloudinary";
import { KulImage } from "@app/entities/kul-image.entity";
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
import { GetShopsDto } from "@app/dto/get-shops.dto";
import { ChatConversationDetailedDto } from "@app/dto/chat-conversation-detailed.dto";
import { ImagesService } from "@app/services/images.service";
import { ImageDto } from "@app/dto/image.dto";
import { CreateOrderDto } from "@app/dto/create-order.dto";
import { Order } from "@app/entities/order.entity";
import { User } from "@app/entities/user.entity";
import { OrderStatus } from "@app/entities/orderStatus.entity";
import { DbTransactionService } from "@app/services/db-transaction.service";
import { OrderSnapshotServiceDto } from "@app/dto/order-snapshot-service.dto";
import { OrderSnapshotBundleDto } from "@app/dto/order-snapshot-bundle.dto";
import { Shop } from "@app/entities/shop.entity";
import { NotificationsService } from "@app/services/notifications.service";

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
    private readonly imagesService: ImagesService,
    private readonly cloudinaryService: CloudinaryService,
    private readonly dbTransactionService: DbTransactionService,
    private readonly notificationsService: NotificationsService,
  ) {}

  async findConversationById(
    id: number,
    activeUser: ActiveUserData,
  ): Promise<ChatConversationDetailedDto | null> {
    const conversation = await this.conversationRepo.findOne({
      select: ChatConversationDetailedDto.Select,
      relations: ChatConversationDetailedDto.Relations,
      order: {
        messages: {
          createdAt: "ASC",
        },
      },
      where: [
        { id, user: { id: activeUser.sub } },
        { id, shop: { user: { id: activeUser.sub } } },
      ],
    });

    if (!conversation) return null;
    const output = ChatConversationDetailedDto.fromEntity(conversation);

    if (output.shop && conversation.shop?.coverId) {
      const image = await this.imagesService.findOneById(
        conversation.shop.coverId,
        { select: ImageDto.Select },
      );

      if (image) {
        output.shop.cover = ImageDto.fromEntity(image);
      }
    }

    return output;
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
        GetShopsDto.queryCover(query, "shop");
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
          constraint: ValidationConstraint.Exists,
          propertyPlace: ValidationPropertyPlace.Params,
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
    const dtoToValidate = new CreateTextMessageDto();
    Object.assign(dtoToValidate, dto);
    const errors = await validate(dtoToValidate);
    if (errors.length) {
      throw new BadRequestException(
        GenericValidationError.errorFrom<CreateTextMessageDto>(errors as any),
      );
    }

    const chatMessage = await this.verifyAndMakeMessage(
      conversationId,
      activeUser,
    );
    const content = dto.content?.trim() ?? "";
    if (!content) {
      throw new BadRequestException(
        GenericValidationError.errorFrom<CreateTextMessageDto>({
          property: "content",
          message: Errors.BadRequest,
          constraint: ValidationConstraint.IsNotEmpty,
        }),
      );
    }

    chatMessage.content = dto.content;

    const newMessage = await this.messageRepo.save(chatMessage);
    await this.notificationsService.notifyMessageReceiver(
      newMessage,
      conversationId,
    );
    return ChatMessageDto.fromEntity(newMessage);
  }

  async createMediaMessage(
    conversationId: number,
    dto: CreateMediaMessage,
    activeUser: ActiveUserData,
  ): Promise<ChatMessageDto> {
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
        url: uploadedImage.secure_url,
        publicId: uploadedImage.publicId,
      });
      const newMessage = await this.messageRepo.save(chatMessage);
      return ChatMessageDto.fromEntity(newMessage);
    } catch (error) {
      this.logger.error(error);
      if (uploadedImage) {
        await this.cloudinaryService.deleteFile(uploadedImage.publicId);
      }
      throw new InternalServerErrorException("Failed to upload images");
    }
  }

  async createOrderMessage(
    activeUser: ActiveUserData,
    createOrderDto: CreateOrderDto,
    conversationId: number,
  ): Promise<ChatMessageDto> {
    const dtoToValidate = new CreateOrderDto();
    Object.assign(dtoToValidate, createOrderDto);
    const errors = await validate(dtoToValidate);
    if (errors.length) {
      throw new BadRequestException(
        GenericValidationError.errorFrom(errors as any),
      );
    }
    const { servicesIds, bundlesIds, ...dto } = createOrderDto;

    return await this.dbTransactionService.runInTransaction(async (runner) => {
      // NOTE: The shop owner who is creating the order/offer
      const conversation = await runner.manager.findOne(ChatConversation, {
        where: {
          id: conversationId,
          shop: { user: { id: activeUser.sub } },
        },
        select: {
          user: { id: true },
          shop: {
            id: true,
            name: true,
            services: OrderSnapshotServiceDto.Select,
            bundles: OrderSnapshotBundleDto.Select,
          },
        },
        relations: {
          user: true,
          shop: {
            services: OrderSnapshotServiceDto.Relations,
            bundles: OrderSnapshotBundleDto.Relations,
          },
        },
      });

      if (!conversation) {
        throw new BadRequestException(
          GenericValidationError.errorFrom({
            property: "conversationId",
            message: "You are not allowed to create an order",
            constraint: ValidationConstraint.IsAllowed,
          }),
        );
      }

      const shop = conversation.shop;
      const client = conversation.user;

      if (!shop || !client) {
        throw new BadRequestException(
          GenericValidationError.errorFrom({
            property: "conversationId",
            message: "Invalid conversation",
            constraint: ValidationConstraint.IsValid,
          }),
        );
      }
      if (!shop.services?.length) {
        throw new BadRequestException(
          GenericValidationError.errorFrom<CreateOrderDto>({
            property: "servicesIds",
            message: "Shop has no services",
            constraint: ValidationConstraint.IsAllowed,
          }),
        );
      }

      const services = shop.services.filter((s) => servicesIds.includes(s.id));
      const bundles = shop.bundles?.filter((b) => bundlesIds?.includes(b.id));

      if (servicesIds.length !== services.length) {
        throw new BadRequestException(
          GenericValidationError.errorFrom<CreateOrderDto>({
            property: "servicesIds",
            message: "Invalid service IDs",
            constraint: ValidationConstraint.IsValid,
          }),
        );
      }
      if (bundlesIds && bundlesIds.length !== bundles?.length) {
        throw new BadRequestException(
          GenericValidationError.errorFrom<CreateOrderDto>({
            property: "bundlesIds",
            message: "Invalid bundle IDs",
            constraint: ValidationConstraint.IsValid,
          }),
        );
      }

      const newOrder = Order.create({
        ...dto,
        user: { id: client.id } as User,
        shop: { id: shop.id } as Shop,
        snapshot: {
          shopName: shop.name,
          services: services.map(OrderSnapshotServiceDto.fromEntity),
          bundles: bundles?.map(OrderSnapshotBundleDto.fromEntity),
        },
        orderStatuses: [],
        conversation: { id: conversationId } as ChatConversation,
      });
      newOrder.orderStatuses.push(
        OrderStatus.create({
          order: newOrder,
          status: OrderStatusTypes.Pending,
        }),
      );

      const savedOrder = await runner.manager.save(newOrder);

      const message = ChatMessage.create({
        order: savedOrder,
        participantType: ChatParticipantType.Shop,
        conversation: { id: conversationId } as ChatConversation,
      });
      const savedMessage = await runner.manager.save(message);
      const newMessage = await runner.manager.findOneOrFail(ChatMessage, {
        where: { id: savedMessage.id },
        relations: ChatMessageDto.Relations,
        select: ChatMessageDto.Select,
      });
      return ChatMessageDto.fromEntity(newMessage);
    });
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
          constraint: ValidationConstraint.IsValid,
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
          constraint: ValidationConstraint.Exists,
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
