import {
  BadRequestException,
  Inject,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
  forwardRef,
} from "@nestjs/common";
import { FindOneOptions, Repository } from "typeorm";
import { Order } from "../entities/order.entity";
import { InjectRepository } from "@nestjs/typeorm";
import { CreateOrderDto } from "../dto/create-order.dto";
import { UsersService } from "@app/services/users.service";
import { ServicesService } from "@app/services/services.service";
import { BundlesService } from "@app/services/bundles.service";
import { ShopsService } from "@app/services/shops.service";
import { FindOrdersQueryDto } from "../dto/find-orders-query.dto";
import { getPaginationResult } from "@app/utils";
import { OrderStatusService } from "./orderStatus.service";
import { CreateOrderStatusDto } from "../dto/create-orderStatus.dto";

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
  ) {}

  async create(
    activeUser: ActiveUserData,
    { shopId, services, bundles, ...dto }: CreateOrderDto,
  ): Promise<Order> {
    const user = await this.usersService.findOneById(activeUser.sub);
    if (!user) {
      throw new NotFoundException(`User with ID ${activeUser.sub} not found.`);
    }

    const shop = await this.shopService.findOneById(shopId);
    if (!shop) {
      throw new BadRequestException(`No shop found matching the ID: ${shop}`);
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
          totalPrice,
        },
      });

      return await this.repo.save(newOrder);
    } catch (err) {
      throw new InternalServerErrorException(err);
    }
  }

  async getServiceDetails(services: ServiceDetail[]) {
    let totalPrice = 0;
    const details = await Promise.all(
      services.map(async (s) => {
        const serviceEntity = await this.servicesService.findOneById(
          s.serviceId,
        );
        if (!serviceEntity) {
          throw new BadRequestException(
            `No service found matching the ID: ${serviceEntity}`,
          );
        }
        const price = serviceEntity.price * s.quantity;
        totalPrice += price;
        return { ...s, price };
      }),
    );
    return { totalPrice, details };
  }

  async getBundleDetails(bundles: BundleDetail[]) {
    let totalPrice = 0;
    const details = await Promise.all(
      bundles.map(async (b) => {
        const bundleEntity = await this.bundlesService.findOneById(b.bundleId);
        if (!bundleEntity) {
          throw new BadRequestException(
            `No bundle found matching the ID: ${bundleEntity}`,
          );
        }
        const price = bundleEntity.price * b.quantity;
        totalPrice += price;
        return { ...b, price };
      }),
    );
    return { totalPrice, details };
  }

  async findAll(
    params: FindOrdersQueryDto = {},
  ): Promise<FindManyResponse<Order>> {
    const { offset = 0, limit = 10, orderBy } = params;

    const queryFields: Array<keyof Order> = [
      "id",
      "totalPrice",
      "createdAt",
      "updatedAt",
    ];

    const [data, total] = await getPaginationResult<Order>({
      repo: this.repo,
      params: { offset, limit, orderBy },
      queryFields,
      // filters: {
      //   statusOrder: params.status,
      // },
    });

    return { data, total, offset, limit };
  }

  findOneById(
    id: number,
    options: FindOneOptions<Order> = {},
  ): Promise<Order | null> {
    return this.repo.findOne({
      where: { id },
      relations: ["orderStatuses"],
      ...options,
    });
  }

  // async cancel(id: number, activeUser: ActiveUserData): Promise<void> {
  //   const user = await this.usersService.findOneById(activeUser.sub);
  //   if (!user) {
  //     throw new NotFoundException(`User with ID ${activeUser.sub} not found.`);
  //   }
  //   const order = await this.repo.findOne({
  //     where: { id },
  //     relations: ["user"],
  //   });
  //   if (!order) throw new NotFoundException();

  //   if (order.user.id !== activeUser.sub) {
  //     throw new UnauthorizedException(
  //       "You are not authorized to delete this order.",
  //     );
  //   }

  //   // if (order.orderStatus !== OrderStatusTypes.Pending) {
  //   //   throw new BadRequestException(
  //   //     `You can cancel your order only if your status was in Pending case`,
  //   //   );
  //   // }

  //   await this.repo.remove(order);
  //   return;
  // }

  async remove(id: number): Promise<void> {
    const order = await this.findOneById(id);

    if (!order) throw new NotFoundException();

    await this.repo.remove(order);
    return;
  }
}
