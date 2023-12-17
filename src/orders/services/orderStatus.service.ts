import { Repository } from "typeorm";
import { OrderStatus } from "../entities/orderStatus.entity";
import { InjectRepository } from "@nestjs/typeorm";
import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
} from "@nestjs/common";
import { CreateOrderStatusDto } from "../dto/create-orderStatus.dto";
import { conflictBoundary } from "@app/utils";
import { OrderStatusTypes } from "src/common/enums/orders.enum";

@Injectable()
export class OrderStatusService {
  constructor(
    @InjectRepository(OrderStatus)
    private readonly repo: Repository<OrderStatus>,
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

  async updateStatus(
    id: number,
    createOrderStatusDto: CreateOrderStatusDto,
  ): Promise<OrderStatus> {
    const orderStatus = await this.findOneById(id);
    if (!orderStatus) throw new BadRequestException("Order not found.");
    if (!createOrderStatusDto.status)
      throw new BadRequestException("status not found.");

    if (
      !this.isStatusUpdateAllowed(
        orderStatus.status,
        createOrderStatusDto.status,
      )
    ) {
      throw new BadRequestException("Invalid status update.");
    }

    const updatedOrderStatus = this.repo.merge(
      orderStatus,
      createOrderStatusDto,
    );
    try {
      return await this.repo.save(updatedOrderStatus);
    } catch (err) {
      conflictBoundary(err);
      throw new InternalServerErrorException(err);
    }
  }

  private isStatusUpdateAllowed(
    currentStatus: OrderStatusTypes,
    newStatus: OrderStatusTypes,
  ): boolean {
    switch (currentStatus) {
      case OrderStatusTypes.Pending:
        return [
          OrderStatusTypes.Accepted,
          OrderStatusTypes.Canceled,
          OrderStatusTypes.Rejected,
        ].includes(newStatus);
      case OrderStatusTypes.Accepted:
        return newStatus === OrderStatusTypes.Started;
      case OrderStatusTypes.Started:
        return newStatus === OrderStatusTypes.Completed;
      default:
        return false;
    }
  }
}
