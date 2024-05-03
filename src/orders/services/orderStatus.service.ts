import { Repository } from "typeorm";
import { OrderStatus } from "../entities/orderStatus.entity";
import { InjectRepository } from "@nestjs/typeorm";
import {
  BadRequestException,
  Inject,
  Injectable,
  InternalServerErrorException,
  Logger,
  NotAcceptableException,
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
import { ShopsService } from "@app/services/shops.service";
import { validate } from "class-validator";
import { OrderStatusDto } from "../dto/order-status.dto";
import { UsersService } from "@app/services/users.service";
import { EventsGateway } from "src/events/events.gateway";
import { Order } from "../entities/order.entity";

@Injectable()
export class OrderStatusService {
  private readonly logger = new Logger(OrderStatusService.name);

  constructor(
    @InjectRepository(OrderStatus)
    private readonly repo: Repository<OrderStatus>,
    @Inject(forwardRef(() => EventsGateway))
    private readonly eventsGateway: EventsGateway,
  ) { }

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
    });
  }

  private async verfiyUser(
    orderId: string,
    activeUser: ActiveUserData,
  ): Promise<{ order: Order; latestOrderStatus: OrderStatus }> {
    const latestOrderStatus = await this.repo.findOne({
      where: {
        order: {
          id: orderId,
          user: { id: activeUser.sub },
        },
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
    const order = latestOrderStatus?.order;
    if (!order) throw new NotFoundException("Order not found.");


    if (!latestOrderStatus) {
      throw new NotAcceptableException("The order status not found.");
    }

    return { order, latestOrderStatus };
  }

  private async verfiyShop(
    orderId: string,
    activeUser: ActiveUserData,
  ): Promise<{ order: Order; latestOrderStatus: OrderStatus }> {
    const latestOrderStatus = await this.repo.findOne({
      where: {
        order: {
          id: orderId,
          user: {
            id: activeUser.sub,
          },
        },
      },
      order: { createdAt: "DESC" },
      relations: {
        order: {
          shop: true,
          user: {
            shop: true,
          },
        },
      },
      select: {
        id: true,
        status: true,
        createdAt: true,
        order: {
          id: true,
          conversation: { id: true },
          shop: { id: true },
          user: { id: true, shop: { id: true } },
        },
      },
    });

    if (!latestOrderStatus) {
      throw new NotAcceptableException("The order status not found.");
    }

    const order = latestOrderStatus.order;

    if (!order) {
      throw new NotFoundException("Order not found.");
    }

    if (!order.user.shop) {
      throw new UnauthorizedException("No shop found for this user.");
    }
    if (order.shop.id !== order.user.shop!.id) {
      throw new UnauthorizedException(
        "This order does not belong to your shop.",
      );
    }

    return { order, latestOrderStatus };
  }

  async acceptOrder(
    orderId: string,
    activeUser: ActiveUserData,
  ): Promise<OrderStatus> {


    const { order, latestOrderStatus } = await this.verfiyUser(
      orderId,
      activeUser,
    );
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
        console.log(
          `Emitting order status update for conversation ID: ${order.conversation.id}`,
        );
        this.eventsGateway.sendOrderStatusUpdate(
          OrderStatusDto.fromEntity(savedOrderStatus),
          order.conversation.id,
        );
      }
      return savedOrderStatus;
    } catch (err) {
      throw new InternalServerErrorException("Failed to accept order", err);
    }
  }

  async startedOrder(
    orderId: string,
    activeUser: ActiveUserData,
  ): Promise<OrderStatus> {
    const { order, latestOrderStatus } = await this.verfiyShop(
      orderId,
      activeUser,
    );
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
      return savedOrderStatus;
    } catch (err) {
      throw new InternalServerErrorException("Failed to start order", err);
    }
  }

  async completedOrder(
    orderId: string,
    activeUser: ActiveUserData,
  ): Promise<OrderStatus> {
    const { order, latestOrderStatus } = await this.verfiyShop(
      orderId,
      activeUser,
    );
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
      return savedOrderStatus;
    } catch (err) {
      throw new InternalServerErrorException("Failed to Complete order", err);
    }
  }

  async cancelOrder(
    activeUser: ActiveUserData,
    orderId: string,
    createStatusMessageDto: UpdateSatusMessageDto,
  ): Promise<OrderStatus> {

    const { order, latestOrderStatus } = await this.verfiyShop(
      orderId,
      activeUser,
    );
    if (latestOrderStatus.status === OrderStatusTypes.Canceled) {
      throw new BadRequestException("Your status is already Canceled!");
    }
    if (latestOrderStatus.status !== OrderStatusTypes.Pending) {
      throw new BadRequestException(
        "You can't cancel your order unless it is Pending!",
      );
    }
    try {
      const newOrderStatus = OrderStatus.create({
        order,
        status: OrderStatusTypes.Canceled,
      });
      order.statusMessage = createStatusMessageDto.statusMessage;

      await this.repo.manager.save(order);

      const savedOrderStatus = await this.repo.save(newOrderStatus);

      if (order?.conversation?.id) {
        this.eventsGateway.sendOrderStatusUpdate(
          OrderStatusDto.fromEntity(savedOrderStatus),
          order.conversation.id,
        );
      }

      return savedOrderStatus;
    } catch (err) {
      throw new InternalServerErrorException("Failed to cancel order", err);
    }
  }

  async cancelOrderAsAdmin(
    orderId: string,
    activeUser: ActiveUserData,
  ): Promise<OrderStatus> {
    const latestOrderStatus = await this.repo.findOne({
      where: {
        order: {
          id: orderId,
          user: { id: activeUser.sub },
        },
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
      return await this.repo.save(newOrderStatus);
    } catch (err) {
      throw new InternalServerErrorException("Failed to cancel order", err);
    }
  }

  async rejectOrder(
    orderId: string,
    createStatusMessageDto: UpdateSatusMessageDto,
    activeUser: ActiveUserData,
  ): Promise<OrderStatus> {
    const { order, latestOrderStatus } = await this.verfiyUser(
      orderId,
      activeUser,
    );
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
      order.statusMessage = createStatusMessageDto.statusMessage;
      await this.repo.manager.save(order);
      const savedOrderStatus = await this.repo.save(newOrderStatus);
      if (order?.conversation?.id) {
        this.eventsGateway.sendOrderStatusUpdate(
          OrderStatusDto.fromEntity(savedOrderStatus),
          order.conversation.id,
        );
      }
      return savedOrderStatus;
    } catch (err) {
      throw new InternalServerErrorException("Failed to reject order", err);
    }
  }
}

/**
 * Accept   -> USER
 * Reject   -> USER
 * Cancel   -> SHOP, ADMIN
 * Start    -> SHOP
 * Complete -> SHOP
 */
