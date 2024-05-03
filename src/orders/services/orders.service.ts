import {
  BadRequestException,
  Inject,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
  UnauthorizedException,
  forwardRef,
} from "@nestjs/common";
import { FindOneOptions, Raw, Repository, SelectQueryBuilder } from "typeorm";
import { Order } from "../entities/order.entity";
import { InjectRepository } from "@nestjs/typeorm";
import { CreateOrderDto } from "../dto/create-order.dto";
import { UsersService } from "@app/services/users.service";
import { ShopsService } from "@app/services/shops.service";
import { FindOrdersQueryDto } from "../dto/find-orders-query.dto";
import { OrderStatusService } from "./orderStatus.service";
import { getPaginationResult } from "@app/utils";
import { ChatService } from "@app/services/chat/chat.service";
import { OrderStatus } from "../entities/orderStatus.entity";
import { OrderStatusTypes } from "src/common/enums/orders.enum";
import { DbTransactionService } from "@app/services/db-transaction.service";
import { ChatMessage } from "@app/entities/chat-message.entity";
import { User } from "@app/entities/user.entity";
import { OrderDto } from "../dto/order.dto";
import { ChatConversation } from "@app/entities/chat-conversation.entity";
import { ChatParticipantType } from "src/common/enums/chat.enum";

@Injectable()
export class OrdersService {
  constructor(
    @InjectRepository(Order)
    private readonly repo: Repository<Order>,
    private readonly usersService: UsersService,
    private readonly dbTransactionService: DbTransactionService,
  ) {}

  async create(
    activeUser: ActiveUserData,
    { conversationId ,servicesIds, bundlesIds, ...dto }: CreateOrderDto,
  ): Promise<[Order, ChatMessage]>  {
    try {
      return await this.dbTransactionService.runInTransaction(
        async (runner) => {
          const user = await runner.manager.findOne(User, {
            where: {
              id: activeUser.sub,
            },
            relations: {
              shop: {
                services: true,
                bundles: true,
                chatConversations: true,
              },
              chatConversations:true,
            },
            select: {
              id: true,
              chatConversations: {
                id:true,
              },
              shop: {
                id: true,
                name: true,
                services: {
                  id:true,
                  name: true,
                  description: true,
                  price: true,
                  priceTo: true,
                  updatedAt: true,
                  unit: {
                    id: true,
                    name: true,
                  }
                },
                bundles: {
                  id:true,
                  name: true,
                  description:true,
                  price: true,
                  updatedAt: true,
                  services: {
                    id: true,
                    name:true,
                  }
                }
               }
            }
          });
          if (!user?.shop) throw new UnauthorizedException();
          const newOrder = Order.create({
            ...dto,
            user: user,
            shop: user.shop,
            statusMessage: "",
            snapshot: {
              user: activeUser.sub,
              shopId: user.shop.id,
              shopName: user.shop.name,
              services: user.shop.services,
              bundles: user.shop.bundles,
            },
          });
          const savedOrder = await runner.manager.save(newOrder);
          const orderStatus = runner.manager.create(OrderStatus, {
            order: savedOrder,
            status: OrderStatusTypes.Pending,
          });
          const savedOrderStatus = await runner.manager.save(orderStatus);
          newOrder.orderStatuses = [savedOrderStatus];
          
          const message = runner.manager.create(ChatMessage, {
            order: savedOrder,
          });
          const savedMessage = await runner.manager.save(message);
          return [savedOrder, savedMessage];
        },
        
      );
    } catch (err) {
      throw new InternalServerErrorException(err);
    }
  }
  async findAll(params: FindOrdersQueryDto): Promise<FindManyResponse<Order>> {
    const { offset = 0, limit = 10 } = params;

    const customQuery = (query: SelectQueryBuilder<Order>) => {
      query.leftJoinAndSelect("query.orderStatuses", "orderStatus");

      if (params.status) {
        query.andWhere("orderStatus.status = :status", {
          status: params.status,
        });
      }
    };

    const [data, total] = await getPaginationResult<Order>({
      repo: this.repo,
      params,
      queryFields: ["orderStatuses", "totalPrice"],
      customQuery,
    });
    return { data, total, offset, limit };
  }

  findOneById(
    id: string,
    options: FindOneOptions<Order> = {},
  ): Promise<Order | null> {
    return this.repo.findOne({
      where: { id },
      relations: {
        orderStatuses: true,
      },
      select: OrderDto.Select,
      ...options,
    });
  }

  async remove(id: string, activeUser: ActiveUserData): Promise<void> {
    const user = await this.usersService.findOneById(activeUser.sub);

    if (!user) {
      throw new UnauthorizedException();
    }
    const order = await this.findOneById(id);

    if (!order) throw new NotFoundException();

    await this.repo.remove(order);
    return;
  }
}
