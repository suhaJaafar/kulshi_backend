import {
  UpdateOrderStatusDetailsDto,
  UpdateOrderStatusDto,
} from "@app/dto/update-order-status-details.dto";
import { DbTransactionService } from "@app/services/db-transaction.service";
import { conflictBoundary } from "@app/utils";
import {
  BadRequestException,
  forwardRef,
  Inject,
  Injectable,
  InternalServerErrorException,
  Logger,
  NotAcceptableException,
  NotFoundException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { OrderStatusTypes } from "src/common/enums/orders.enum";
import { EventsGateway } from "src/events/events.gateway";
import { Repository } from "typeorm";
import { OrderStatusDto } from "../dto/order-status.dto";
import { Order } from "../entities/order.entity";
import { OrderStatus } from "../entities/orderStatus.entity";
import { GenericValidationError } from "@app/dto/validation-error.dto";

@Injectable()
export class OrderStatusService {
  private readonly logger = new Logger(OrderStatusService.name);

  constructor(
    @InjectRepository(OrderStatus)
    private readonly repo: Repository<OrderStatus>,
    @Inject(forwardRef(() => EventsGateway))
    private readonly eventsGateway: EventsGateway,
    private readonly dbTransactionService: DbTransactionService,
  ) {}

  async acceptOrder(
    orderId: string,
    activeUser: ActiveUserData,
  ): Promise<OrderStatusDto> {
    const latestOrderStatus = await this.verifyUserAndGetOrderStatus(
      orderId,
      activeUser,
    );
    const order = latestOrderStatus.order;
    if (latestOrderStatus.status !== OrderStatusTypes.Pending) {
      throw new BadRequestException("Order status is not Pending.");
    }

    try {
      const newOrderStatus = OrderStatus.create({
        order,
        status: OrderStatusTypes.Accepted,
      });
      const savedOrderStatus = await this.repo.save(newOrderStatus);
      if (order?.conversation?.id) {
        this.eventsGateway.sendOrderStatusUpdate(
          OrderStatusDto.fromEntity(savedOrderStatus),
          order.conversation.id,
        );
      }
      return OrderStatusDto.fromEntity(savedOrderStatus);
    } catch (err) {
      conflictBoundary(err);
      this.logger.error(err);
      throw new InternalServerErrorException();
    }
  }

  async startOrder(
    orderId: string,
    activeUser: ActiveUserData,
  ): Promise<OrderStatusDto> {
    const { order, ...latestOrderStatus } =
      await this.verifyShopAndGetOrderStatus(orderId, activeUser);

    if (latestOrderStatus.status !== OrderStatusTypes.Accepted) {
      throw new BadRequestException("Order status is not Accepted.");
    }

    try {
      const newOrderStatus = OrderStatus.create({
        order,
        status: OrderStatusTypes.Started,
      });

      const savedOrderStatus = await this.repo.save(newOrderStatus);

      if (order?.conversation?.id) {
        this.eventsGateway.sendOrderStatusUpdate(
          OrderStatusDto.fromEntity(savedOrderStatus),
          order.conversation.id,
        );
      }
      return OrderStatusDto.fromEntity(savedOrderStatus);
    } catch (err) {
      conflictBoundary(err);
      this.logger.error(err);
      throw new InternalServerErrorException();
    }
  }

  async completedOrder(
    orderId: string,
    activeUser: ActiveUserData,
  ): Promise<OrderStatusDto> {
    const latestOrderStatus = await this.verifyShopAndGetOrderStatus(
      orderId,
      activeUser,
    );

    const order = latestOrderStatus.order;
    if (latestOrderStatus.status !== OrderStatusTypes.Started) {
      throw new BadRequestException("Order status is not Started.");
    }

    try {
      const newOrderStatus = OrderStatus.create({
        order,
        status: OrderStatusTypes.Completed,
      });

      const savedOrderStatus = await this.repo.save(newOrderStatus);
      if (order?.conversation?.id) {
        this.eventsGateway.sendOrderStatusUpdate(
          OrderStatusDto.fromEntity(savedOrderStatus),
          order.conversation.id,
        );
      }
      return OrderStatusDto.fromEntity(savedOrderStatus);
    } catch (err) {
      conflictBoundary(err);
      this.logger.error(err);
      throw new InternalServerErrorException("Failed to Complete order");
    }
  }

  async cancelOrder(
    activeUser: ActiveUserData,
    dto: UpdateOrderStatusDetailsDto,
  ): Promise<OrderStatusDto> {
    const latestOrderStatus = await this.verifyShopAndGetOrderStatus(
      dto.orderId,
      activeUser,
    );
    if (latestOrderStatus.status === OrderStatusTypes.Canceled) {
      throw new BadRequestException("Your status is already Canceled!");
    }
    const order = latestOrderStatus.order;
    if (latestOrderStatus.status !== OrderStatusTypes.Pending) {
      throw new BadRequestException(
        "You can't cancel your order unless it is Pending!",
      );
    }

    try {
      return this.dbTransactionService.runInTransaction(async (runner) => {
        const newOrderStatus = OrderStatus.create({
          order,
          status: OrderStatusTypes.Canceled,
        });
        order.terminationReason = dto.terminationReason;

        await runner.manager.save(Order, order);
        const savedOrderStatus = await runner.manager.save(
          OrderStatus,
          newOrderStatus,
        );

        if (order?.conversation?.id) {
          this.eventsGateway.sendOrderStatusUpdate(
            OrderStatusDto.fromEntity(savedOrderStatus),
            order.conversation.id,
          );
        }

        return OrderStatusDto.fromEntity(savedOrderStatus);
      });
    } catch (e) {
      conflictBoundary(e);
      this.logger.error(e);
      throw new InternalServerErrorException();
    }
  }

  async cancelOrderAsAdmin(orderId: string): Promise<OrderStatusDto> {
    const latestOrderStatus = await this.repo.findOne({
      where: {
        order: { id: orderId },
      },
      order: { createdAt: "DESC" },
      relations: { order: { user: true } },
      select: {
        id: true,
        status: true,
        createdAt: true,
        order: {
          id: true,
          conversation: { id: true },
          user: { id: true },
        },
      },
    });
    if (!latestOrderStatus) {
      throw new NotAcceptableException("The order cannot be canceled.");
    }
    const order = latestOrderStatus.order;
    if (!order) {
      throw new NotFoundException("Order not found.");
    }

    try {
      const newOrderStatus = OrderStatus.create({
        order,
        status: OrderStatusTypes.Canceled,
      });

      await this.repo.manager.save(order);
      const savedOrderStatus = await this.repo.save(newOrderStatus);
      return OrderStatusDto.fromEntity(savedOrderStatus);
    } catch (err) {
      throw new InternalServerErrorException("Failed to cancel order", err);
    }
  }

  async rejectOrder(
    activeUser: ActiveUserData,
    dto: UpdateOrderStatusDetailsDto,
  ): Promise<OrderStatusDto> {
    const latestOrderStatus = await this.verifyUserAndGetOrderStatus(
      dto.orderId,
      activeUser,
    );
    const order = latestOrderStatus.order;
    if (latestOrderStatus.status !== OrderStatusTypes.Pending) {
      throw new BadRequestException(
        "You Can't Rejected Your Order If Its not Pending!",
      );
    }
    try {
      const newOrderStatus = OrderStatus.create({
        order,
        status: OrderStatusTypes.Rejected,
      });
      order.terminationReason = dto.terminationReason;
      await this.repo.manager.save(order);
      const savedOrderStatus = await this.repo.save(newOrderStatus);
      if (order?.conversation?.id) {
        this.eventsGateway.sendOrderStatusUpdate(
          OrderStatusDto.fromEntity(savedOrderStatus),
          order.conversation.id,
        );
      }
      return OrderStatusDto.fromEntity(savedOrderStatus);
    } catch (err) {
      throw new InternalServerErrorException("Failed to reject order", err);
    }
  }

  private async verifyUserAndGetOrderStatus(
    orderId: string,
    activeUser: ActiveUserData,
  ): Promise<OrderStatus> {
    const latestOrderStatus = await this.repo.findOne({
      order: { createdAt: "DESC" },
      where: {
        order: {
          id: orderId,
          user: { id: activeUser.sub },
        },
      },
      relations: {
        order: {
          user: true,
          conversation: true,
          orderStatuses: OrderStatusDto.Relations,
        },
      },
      select: {
        ...OrderStatusDto.Select,
        createdAt: true,
        order: {
          id: true,
          conversation: { id: true },
          user: { id: true },
        },
      },
    });
    if (!latestOrderStatus) throw new NotFoundException();

    return latestOrderStatus;
  }

  private async verifyShopAndGetOrderStatus(
    orderId: string,
    activeUser: ActiveUserData,
  ): Promise<OrderStatus> {
    const latestOrderStatus = await this.repo.findOne({
      order: { createdAt: "DESC" },
      where: {
        order: {
          id: orderId,
          shop: {
            user: {
              id: activeUser.sub,
            },
          },
        },
      },
      relations: {
        order: {
          conversation: true,
          shop: { user: true },
          orderStatuses: OrderStatusDto.Relations,
        },
      },
      select: {
        ...OrderStatusDto.Select,
        createdAt: true,
        order: {
          id: true,
          conversation: { id: true },
          shop: {
            id: true,
            user: { id: true },
          },
        },
      },
    });
    if (!latestOrderStatus)
      throw new BadRequestException(
        GenericValidationError.errorFrom({
          property: "orderId",
          message: "Invalid order ID",
        }),
      );
    const order = latestOrderStatus.order;

    if (!order) {
      this.logger.error(`Order with ID (${orderId}) not found.`);
      throw new InternalServerErrorException();
    }
    if (!order.user?.shop) {
      this.logger.error("No shop found for this user.");
      throw new InternalServerErrorException();
    }

    return latestOrderStatus;
  }

  async updateStatus(
    data: UpdateOrderStatusDto,
    activeUser: ActiveUserData,
  ): Promise<OrderStatusDto> {
    switch (data.status) {
      case OrderStatusTypes.Accepted:
        return this.acceptOrder(data.orderId, activeUser);
      case OrderStatusTypes.Started:
        return this.startOrder(data.orderId, activeUser);
      case OrderStatusTypes.Completed:
        return this.completedOrder(data.orderId, activeUser);
      case OrderStatusTypes.Canceled:
        return this.cancelOrder(activeUser, data);
      case OrderStatusTypes.Rejected:
        return this.rejectOrder(activeUser, data);
      default:
        throw new BadRequestException("Invalid order status.");
    }
  }
}
