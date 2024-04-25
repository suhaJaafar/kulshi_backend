import { Repository } from "typeorm";
import { OrderStatus } from "../entities/orderStatus.entity";
import { InjectRepository } from "@nestjs/typeorm";
import {
  BadRequestException,
  Inject,
  Injectable,
  InternalServerErrorException,
  Logger,
  NotFoundException,
  UnauthorizedException,
  forwardRef,
} from "@nestjs/common";
import { CreateOrderStatusDto } from "../dto/create-orderStatus.dto";
import { conflictBoundary } from "@app/utils";
import { OrderStatusTypes } from "src/common/enums/orders.enum";
import { UpdateSatusMessageDto } from "../dto/update-status-message.dto";
import { OrdersService } from "./orders.service";
import { DbTransactionService } from "@app/services/db-transaction.service";
import { Order } from "../entities/order.entity";
import { UserRole } from "@app/enums";
import { ShopsService } from "@app/services/shops.service";
import { validate } from "class-validator";
import { OrderStatusDto } from "../dto/order-status.dto";
import { UsersService } from "@app/services/users.service";

@Injectable()
export class OrderStatusService {
  private readonly logger = new Logger(OrderStatusService.name);

  constructor(
    @InjectRepository(OrderStatus)
    private readonly repo: Repository<OrderStatus>,
    @Inject(forwardRef(() => OrdersService))
    private readonly ordersService: OrdersService,
    private readonly shopService: ShopsService,
    private readonly usersService: UsersService,

    private readonly dbTransactionService: DbTransactionService,
  ) {}

  async create({ status }: CreateOrderStatusDto): Promise<OrderStatus> {
    const errors = await validate(CreateOrderStatusDto);
    if (errors.length) throw new BadRequestException(errors);
    const orderStatus = OrderStatus.create({ status: status });
    try {
      return await this.repo.save(orderStatus);
    } catch (err) {
      conflictBoundary(err);
      throw new InternalServerErrorException(err);
    }
  }

  findOneById(
    id: number,
    activeUser: ActiveUserData,
  ): Promise<OrderStatus | null> {
    return this.repo.findOne({
      where: [
        {
          id: id,
          order: {
            user: { id: activeUser.sub },
          },
        },
        {
          id: id,
          order: {
            shop: { user: { id: activeUser.sub } },
          },
        },
      ],
      relations: OrderStatusDto.Relations,
    });
  }

  async acceptOrder(
    orderId: string,
    activeUser: ActiveUserData,
  ): Promise<OrderStatus> {
    try {
      return await this.dbTransactionService.runInTransaction(
        async (queryRunner) => {
          const latestOrderStatus = await this.repo.findOne({
            where: { order: { id: orderId } },
            order: { createdAt: "DESC" },
            relations: ["order"],
          });

          if (!latestOrderStatus) {
            throw new NotFoundException(
              "No order status found for this order.",
            );
          }

          const order = latestOrderStatus.order;

          if (!order) {
            throw new NotFoundException("Order not found.");
          }

          const shop = await this.shopService.findOneByUserId(activeUser.sub);

          if (!shop) {
            throw new UnauthorizedException("No shop found for this user.");
          }

          if (order.shop.id !== shop.id) {
            throw new UnauthorizedException(
              "This order does not belong to your shop.",
            );
          }

          if (latestOrderStatus.status !== OrderStatusTypes.Pending) {
            throw new BadRequestException("Order status is not Pending.");
          }

          const newOrderStatus = this.repo.create({
            order,
            status: OrderStatusTypes.Accepted,
          });

          return await queryRunner.manager.save(newOrderStatus);
        },
      );
    } catch (err) {
      throw new InternalServerErrorException("Failed to accept order", err);
    }
  }

  async startedOrder(
    orderId: string,
    activeUser: ActiveUserData,
  ): Promise<OrderStatus> {
    try {
      return await this.dbTransactionService.runInTransaction(
        async (queryRunner) => {
          const latestOrderStatus = await this.repo.findOne({
            where: { order: { id: orderId } },
            order: { createdAt: "DESC" },
            relations: ["order"],
          });

          if (!latestOrderStatus) {
            throw new NotFoundException(
              "No order status found for this order.",
            );
          }

          const order = latestOrderStatus.order;

          if (!order) {
            throw new NotFoundException("Order not found.");
          }

          const shop = await this.shopService.findOneByUserId(activeUser.sub);

          if (!shop) {
            throw new UnauthorizedException("No shop found for this user.");
          }

          if (order.shop.id !== shop.id) {
            throw new UnauthorizedException(
              "This order does not belong to your shop.",
            );
          }
          if (latestOrderStatus.status !== OrderStatusTypes.Accepted) {
            throw new BadRequestException("Order status is not Accepted.");
          }

          const newOrderStatus = OrderStatus.create({
            order,
            status: OrderStatusTypes.Started,
          });
          return await queryRunner.manager.save(newOrderStatus);
        },
      );
    } catch (err) {
      throw new InternalServerErrorException("Failed to start order", err);
    }
  }

  async completedOrder(
    orderId: string,
    activeUser: ActiveUserData,
  ): Promise<OrderStatus> {
    try {
      return await this.dbTransactionService.runInTransaction(
        async (queryRunner) => {
          const latestOrderStatus = await this.repo.findOne({
            where: { order: { id: orderId } },
            order: { createdAt: "DESC" },
            relations: ["order"],
          });

          if (!latestOrderStatus) {
            throw new NotFoundException(
              "No order status found for this order.",
            );
          }

          const order = latestOrderStatus.order;

          if (!order) {
            throw new NotFoundException("Order not found.");
          }

          const shop = await this.shopService.findOneByUserId(activeUser.sub);

          if (!shop) {
            throw new UnauthorizedException("No shop found for this user.");
          }

          if (order.shop.id !== shop.id) {
            throw new UnauthorizedException(
              "This order does not belong to your shop.",
            );
          }
          if (latestOrderStatus.status !== OrderStatusTypes.Started) {
            throw new BadRequestException("Order status is not Started.");
          }

          const newOrderStatus = OrderStatus.create({
            order,
            status: OrderStatusTypes.Completed,
          });
          return await queryRunner.manager.save(newOrderStatus);
        },
      );
    } catch (err) {
      throw new InternalServerErrorException("Failed to complete order", err);
    }
  }

  async cancelOrder(
    activeUser: ActiveUserData,
    orderId: string,
    createStatusMessageDto: UpdateSatusMessageDto,
  ): Promise<OrderStatus> {
    try {
      return await this.dbTransactionService.runInTransaction(
        async (queryRunner) => {
          const latestOrderStatus = await this.repo.findOne({
            where: { order: { id: orderId } },
            order: { createdAt: "DESC" },
            relations: ["order"],
          });
          const user = await this.usersService.findOneById(activeUser.sub);

          if (!user) {
            throw new UnauthorizedException("No user found.");
          }
          if (!latestOrderStatus) {
            throw new NotFoundException(
              "No order status found for this order.",
            );
          }
          const order = latestOrderStatus.order;

          if (order.user.id !== user.id) {
            throw new UnauthorizedException(
              "This order does not belong to user.",
            );
          }
          if (!order) {
            throw new NotFoundException("Order not found.");
          }

          if (latestOrderStatus.status === OrderStatusTypes.Canceled) {
            throw new BadRequestException("Your status is already Canceled!");
          }
          if (latestOrderStatus.status !== OrderStatusTypes.Pending) {
            throw new BadRequestException(
              "You can't cancel your order unless it is Pending!",
            );
          }

          const newOrderStatus = OrderStatus.create({
            order,
            status: OrderStatusTypes.Canceled,
          });
          order.statusMessage = createStatusMessageDto.statusMessage;

          await queryRunner.manager.save(order);
          return await queryRunner.manager.save(newOrderStatus);
        },
      );
    } catch (err) {
      throw new InternalServerErrorException("Failed to cancel order", err);
    }
  }

  async cancelOrderAsAdmin(orderId: string): Promise<OrderStatus> {
    try {
      return await this.dbTransactionService.runInTransaction(
        async (queryRunner) => {
          const latestOrderStatus = await this.repo.findOne({
            where: { order: { id: orderId } },
            order: { createdAt: "DESC" },
            relations: ["order"],
          });
          if (!latestOrderStatus) {
            throw new NotFoundException(
              "No order status found for this order.",
            );
          }
          const order = latestOrderStatus.order;
          if (!order) {
            throw new NotFoundException("Order not found.");
          }

          if (latestOrderStatus.status === OrderStatusTypes.Canceled) {
            throw new BadRequestException("Your status is already Canceled!");
          }
          if (latestOrderStatus.status !== OrderStatusTypes.Pending) {
            throw new BadRequestException(
              "You can't cancel your order unless it is Pending!",
            );
          }

          const newOrderStatus = OrderStatus.create({
            order,
            status: OrderStatusTypes.Canceled,
          });

          await queryRunner.manager.save(order);
          return await queryRunner.manager.save(newOrderStatus);
        },
      );
    } catch (err) {
      throw new InternalServerErrorException("Failed to cancel order", err);
    }
  }

  async rejectOrder(
    orderId: string,
    createStatusMessageDto: UpdateSatusMessageDto,
    activeUser: ActiveUserData,
  ): Promise<OrderStatus> {
    try {
      return await this.dbTransactionService.runInTransaction(
        async (queryRunner) => {
          const latestOrderStatus = await this.repo.findOne({
            where: { order: { id: orderId } },
            order: { createdAt: "DESC" },
            relations: ["order"],
          });

          if (!latestOrderStatus) {
            throw new NotFoundException(
              "No order status found for this order.",
            );
          }

          const order = latestOrderStatus.order;

          if (!order) {
            throw new NotFoundException("Order not found.");
          }

          const shop = await this.shopService.findOneByUserId(activeUser.sub);

          if (!shop) {
            throw new UnauthorizedException("No shop found for this user.");
          }

          if (order.shop.id !== shop.id) {
            throw new UnauthorizedException(
              "This order does not belong to your shop.",
            );
          }
          if (latestOrderStatus.status !== OrderStatusTypes.Pending) {
            throw new BadRequestException(
              "You Cant Rejected Your Order If Its not Pending!",
            );
          }

          const newOrderStatus = OrderStatus.create({
            order,
            status: OrderStatusTypes.Rejected,
          });
          order.statusMessage = createStatusMessageDto.statusMessage;
          await queryRunner.manager.save(order);

          return await queryRunner.manager.save(newOrderStatus);
        },
      );
    } catch (err) {
      throw new InternalServerErrorException("Failed to reject order", err);
    }
  }
}
