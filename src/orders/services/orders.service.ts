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
import { ServicesService } from "@app/services/services.service";
import { BundlesService } from "@app/services/bundles.service";
import { ShopsService } from "@app/services/shops.service";
import { FindOrdersQueryDto } from "../dto/find-orders-query.dto";
import { OrderStatusService } from "./orderStatus.service";
import { CreateOrderStatusDto } from "../dto/create-orderStatus.dto";
import { getPaginationResult } from "@app/utils";
import { ChatConversation } from "@app/entities/chat-conversation.entity";
import { ChatService } from "@app/services/chat/chat.service";

interface ServiceDetail {
  serviceId: number;
  quantity: number;
}

interface BundleDetail {
  bundleId: number;
  quantity: number;
}
@Injectable()
export class OrdersService {
  constructor(
    @InjectRepository(Order)
    private readonly repo: Repository<Order>,
    @Inject(forwardRef(() => OrderStatusService))
    private readonly orderStatusService: OrderStatusService,
    private readonly usersService: UsersService,
    private readonly shopService: ShopsService,
    private readonly servicesService: ServicesService,
    private readonly bundlesService: BundlesService,
    private readonly chatService: ChatService,
  ) {}

  async create(
    activeUser: ActiveUserData,
    { shopId, services, bundles,conversationId,  ...dto }: CreateOrderDto,
  ): Promise<Order> {
    const user = await this.usersService.findOneById(activeUser.sub);
    if (!user) throw new UnauthorizedException();

    const shop = await this.shopService.findOneById(shopId);
    if (!shop) {
      throw new BadRequestException(`No shop found matching the ID: ${shop}`);
    }

    const conversation = await this.chatService.findConversationWithShop(activeUser, shopId);
    if (!conversation) {
      throw new BadRequestException(`The shop is not part of the conversation ${conversationId}`);
    }

    try {
      const serviceDetails = await this.getServiceDetails(services);
      const bundleDetails = await this.getBundleDetails(bundles);

      const orderStatusDto = new CreateOrderStatusDto();
      const newOrderStatus =
        await this.orderStatusService.create(orderStatusDto);

      const totalPrice = serviceDetails.totalPrice + bundleDetails.totalPrice;

      const newOrder = Order.create({
        ...dto,
        user: user,
        shop,
        totalPrice,
        orderStatuses: [newOrderStatus],
        snapshot: {
          user: activeUser.sub,
          shopId: shop.id,
          shopName: shop.name,
          orderStatus: newOrderStatus,
          services: serviceDetails.details,
          bundles: bundleDetails.details,
        },
        conversation: new ChatConversation,
      });

      return await this.repo.save(newOrder);
    } catch (err) {
      throw new InternalServerErrorException(err);
    }
  }

  async getServiceDetails(services: ServiceDetail[]) {
    try {
      const allServicesResponse = await this.servicesService.findAll();
      const allFetchedServices = allServicesResponse.data;

      let totalPrice = 0;
      const details = [];

      const serviceMap = new Map(
        allFetchedServices.map((service) => [service.id, service]),
      );

      for (const requestedService of services) {
        const serviceEntity = serviceMap.get(requestedService.serviceId);

        if (!serviceEntity) {
          throw new BadRequestException(
            `No service found matching the ID: ${requestedService.serviceId}`,
          );
        }

        const price = serviceEntity.price * requestedService.quantity;
        totalPrice += price;
        details.push({ ...requestedService, price });
      }

      if (services.length !== details.length) {
        throw new BadRequestException(
          "Mismatch in the number of requested and available services",
        );
      }

      return { totalPrice, details };
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  async getBundleDetails(bundles: BundleDetail[],
) {
    try {
      const allBundlesResponse = await this.bundlesService.findAll({});
      const allFetchedBundles = allBundlesResponse.data;

      let totalPrice = 0;
      const details = [];

      const bundleMap = new Map(
        allFetchedBundles.map((bundle) => [bundle.id, bundle]),
      );

      for (const requestedBundle of bundles) {
        const bundleEntity = bundleMap.get(requestedBundle.bundleId);

        if (!bundleEntity) {
          throw new BadRequestException(
            `No service found matching the ID: ${requestedBundle.bundleId}`,
          );
        }

        const price = bundleEntity.price * requestedBundle.quantity;
        totalPrice += price;
        details.push({ ...requestedBundle, price });
      }

      if (bundles.length !== details.length) {
        throw new BadRequestException(
          "Mismatch in the number of requested and available bundles",
        );
      }

      return { totalPrice, details };
    } catch (error) {
      throw new BadRequestException(error.message);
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
    id: number,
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

  async remove(id: number): Promise<void> {
    const order = await this.findOneById(id);

    if (!order) throw new NotFoundException();

    await this.repo.remove(order);
    return;
  }
}
