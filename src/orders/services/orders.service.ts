import {
  BadRequestException,
  Inject,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
  UnauthorizedException,
  forwardRef,
} from "@nestjs/common";
import { FindOneOptions, Repository, SelectQueryBuilder } from "typeorm";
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

@Injectable()
export class OrdersService {
  constructor(
    @InjectRepository(Order)
    private readonly repo: Repository<Order>,
    @Inject(forwardRef(() => OrderStatusService))
    private readonly orderStatusService: OrderStatusService,
    private readonly usersService: UsersService,
    private readonly shopService: ShopsService,
    private readonly chatService: ChatService,
    private readonly dbTransactionService: DbTransactionService,
  ) {}

  async create(
    activeUser: ActiveUserData,
    { conversationId, services, bundles, ...dto }: CreateOrderDto,
  ): Promise<Order> {
    try {
      return await this.dbTransactionService.runInTransaction(
        async (runner) => {
          const user = await this.usersService.findOneById(activeUser.sub);
          if (!user) throw new UnauthorizedException();
          const shop = await this.shopService.findOneById(activeUser.sub);
          if (!shop) {
            throw new UnauthorizedException();
          }
          const orderStatus = OrderStatus.create({
            status: OrderStatusTypes.Pending,
          });
          const conversation = await this.chatService.findConversationWithShop(
            activeUser,
            shop.id,
          );
          if (!conversation) {
            throw new BadRequestException(
              `The shop is not part of the conversation ${conversationId}`,
            );
          }
          const newOrder = Order.create({
            ...dto,
            user: user,
            shop,
            orderStatuses: [orderStatus],
            snapshot: {
              user: activeUser.sub,
              shopId: shop.id,
              shopName: shop.name,
              services: services,
              bundles: bundles,
            },
            statusMessage: "",
          });
          return await runner.manager.save(newOrder);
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
