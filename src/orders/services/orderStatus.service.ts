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
  forwardRef,
} from "@nestjs/common";
import { CreateOrderStatusDto } from "../dto/create-orderStatus.dto";
import { conflictBoundary } from "@app/utils";
import { OrderStatusTypes } from "src/common/enums/orders.enum";
import { UpdateSatusMessageDto } from "../dto/update-status-message.dto";
import { UsersService } from "@app/services/users.service";
import { OrdersService } from "./orders.service";
import { DbTransactionService } from "@app/services/db-transaction.service";

@Injectable()
export class OrderStatusService {
  private readonly logger = new Logger(OrderStatusService.name);

  constructor(
    @InjectRepository(OrderStatus)
    private readonly repo: Repository<OrderStatus>,
    @Inject(forwardRef(() => OrdersService))
    private readonly ordersService: OrdersService,
    private readonly dbTransactionService: DbTransactionService,
    private readonly usersService: UsersService,
  ) {}

  async create({ status }: CreateOrderStatusDto): Promise<OrderStatus> {
    const orderStatus = OrderStatus.create({ status: status });

    try {
      return await this.repo.save(orderStatus);
    } catch (err) {
      conflictBoundary(err);
      throw new InternalServerErrorException(err);
    }
  }

  findOneById(id: number): Promise<OrderStatus | null> {
    return this.repo.findOneBy({ id });
  }

  async acceptOrder(
    orderId: number,
    activeUser: ActiveUserData,
  ): Promise<OrderStatus> {
    try {
      return await this.dbTransactionService.runInTransaction(
        async (queryRunner) => {
          const user = await this.usersService.findOneById(activeUser.sub);
          if (!user) {
            throw new NotFoundException(
              `User with ID ${activeUser.sub} not found.`,
            );
          }

          const order = await this.ordersService.findOneById(orderId, {
            where: {
              id: orderId,
              shop: { user: { id: activeUser.sub } },
            },
            relations: {
              orderStatuses: true,
            },
            select: {
              orderStatuses: true,
            },
          });

          if (!order) throw new NotFoundException("Order not found.");

          const latestOrderStatus =
            order.orderStatuses[order.orderStatuses.length - 1];
          if (
            !latestOrderStatus ||
            latestOrderStatus.status !== OrderStatusTypes.Pending
          ) {
            throw new BadRequestException("Order status is not Pending.");
          }
          const newOrderStatus = OrderStatus.create({
            order,
            status: OrderStatusTypes.Accepted,
          });
          return await queryRunner.manager.save(newOrderStatus);
        },
      );
    } catch (err) {
      this.logger.error(err);
      throw new InternalServerErrorException("Failed to cancel order");
    }
  }

  async startedOrder(
    orderId: number,
    activeUser: ActiveUserData,
  ): Promise<OrderStatus> {
    try {
      return await this.dbTransactionService.runInTransaction(
        async (queryRunner) => {
          const user = await this.usersService.findOneById(activeUser.sub);
          if (!user) {
            throw new NotFoundException(
              `User with ID ${activeUser.sub} not found.`,
            );
          }

          const order = await this.ordersService.findOneById(orderId, {
            where: {
              id: orderId,
              shop: { user: { id: activeUser.sub } },
            },
            relations: {
              orderStatuses: true,
            },
            select: {
              orderStatuses: true,
            },
          });

          if (!order) throw new NotFoundException("Order not found.");
          const latestOrderStatus =
            order.orderStatuses[order.orderStatuses.length - 1];
          if (
            !latestOrderStatus ||
            latestOrderStatus.status !== OrderStatusTypes.Accepted
          ) {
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
      this.logger.error(err);
      throw new InternalServerErrorException("Failed to cancel order");
    }
  }

  async completedOrder(
    orderId: number,
    activeUser: ActiveUserData,
  ): Promise<OrderStatus> {
    try {
      return await this.dbTransactionService.runInTransaction(
        async (queryRunner) => {
          const user = await this.usersService.findOneById(activeUser.sub);
          if (!user) {
            throw new NotFoundException(
              `User with ID ${activeUser.sub} not found.`,
            );
          }

          const order = await this.ordersService.findOneById(orderId, {
            where: {
              id: orderId,
              shop: { user: { id: activeUser.sub } },
            },
            relations: {
              orderStatuses: true,
            },
            select: {
              orderStatuses: true,
            },
          });

          if (!order) throw new NotFoundException("Order not found.");

          const latestOrderStatus =
            order.orderStatuses[order.orderStatuses.length - 1];
          if (
            !latestOrderStatus ||
            latestOrderStatus.status !== OrderStatusTypes.Started
          ) {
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
      this.logger.error(err);
      throw new InternalServerErrorException("Failed to cancel order");
    }
  }

  async cancelOrder(
    orderId: number,
    activeUser: ActiveUserData,
    createStatusMessageDto: UpdateSatusMessageDto,
  ): Promise<OrderStatus> {
    try {
      return await this.dbTransactionService.runInTransaction(
        async (queryRunner) => {
          const user = await this.usersService.findOneById(activeUser.sub);
          if (!user) {
            throw new NotFoundException(
              `User with ID ${activeUser.sub} not found.`,
            );
          }

          const order = await this.ordersService.findOneById(orderId, {
            relations: {
              orderStatuses: true,
            },
            select: {
              orderStatuses: true,
            },
          });
          if (!order) throw new NotFoundException("Order not found.");

          const latestOrderStatus =
            order.orderStatuses[order.orderStatuses.length - 1];
          if (
            !latestOrderStatus ||
            latestOrderStatus.status === OrderStatusTypes.Canceled
          ) {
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
      this.logger.error(err);
      throw new InternalServerErrorException("Failed to cancel order");
    }
  }

  async rejectOrder(
    orderId: number,
    activeUser: ActiveUserData,
    createStatusMessageDto: UpdateSatusMessageDto,
  ): Promise<OrderStatus> {
    try {
      return await this.dbTransactionService.runInTransaction(
        async (queryRunner) => {
          const user = await this.usersService.findOneById(activeUser.sub);
          if (!user) {
            throw new NotFoundException(
              `User with ID ${activeUser.sub} not found.`,
            );
          }

          const order = await this.ordersService.findOneById(orderId, {
            where: {
              id: orderId,
              shop: { user: { id: activeUser.sub } },
            },
            relations: {
              orderStatuses: true,
            },
            select: {
              orderStatuses: true,
            },
          });

          if (!order) throw new NotFoundException("Order not found.");

          const latestOrderStatus =
            order.orderStatuses[order.orderStatuses.length - 1];
          if (
            !latestOrderStatus ||
            latestOrderStatus.status !== OrderStatusTypes.Pending
          ) {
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
      this.logger.error(err);
      throw new InternalServerErrorException("Failed to cancel order");
    }
  }
}
