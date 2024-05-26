import { getPaginationResult } from "@app/utils";
import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { FindOneOptions, Repository, SelectQueryBuilder } from "typeorm";
import { FindOrdersQueryDto } from "../dto/find-orders-query.dto";
import { OrderDto } from "../dto/order.dto";
import { Order } from "../entities/order.entity";

@Injectable()
export class OrdersService {
  constructor(
    @InjectRepository(Order)
    private readonly repo: Repository<Order>,
  ) {}

  async findAll(
    params: FindOrdersQueryDto,
  ): Promise<FindManyResponse<OrderDto>> {
    const { offset = 0, limit = 10 } = params;

    const customQuery = (query: SelectQueryBuilder<Order>) => {
      query.leftJoinAndSelect("query.orderStatuses", "orderStatus");

      if (params.statuses) {
        query.andWhere("orderStatus.status = :status", {
          status: params.statuses,
        });
      }
    };

    const [data, total] = await getPaginationResult<Order>({
      repo: this.repo,
      select: OrderDto.Select,
      params,
      queryFields: ["orderStatuses", "totalPrice"],
      customQuery,
    });
    return { data: data.map(OrderDto.fromEntity), total, offset, limit };
  }

  async findOneById(
    id: string,
    options: FindOneOptions<Order> = {},
  ): Promise<OrderDto | null> {
    const order = await this.repo.findOne({
      where: { id },
      relations: OrderDto.Relations,
      select: OrderDto.Select,
      ...options,
    });

    return order ? OrderDto.fromEntity(order) : null;
  }

  async findOrderHistory(
    user: ActiveUserData,
    params: FindOrdersQueryDto,
    asShop = false,
  ): Promise<FindManyResponse<OrderDto>> {
    const { offset = 0, limit = 10 } = params;

    const customQuery = (query: SelectQueryBuilder<Order>) => {
      query.leftJoinAndSelect("query.orderStatuses", "orderStatus");

      if (asShop) {
        query.andWhere("query.shopId = :shopId", { shopId: user.sub });
      } else {
        query.andWhere("query.userId = :userId", { userId: user.sub });
      }

      if ((params.statuses?.length ?? 0) > 0) {
        query.andWhere("orderStatus.status IN (:...statuses)", {
          statuses: params.statuses,
        });
      }
    };

    const [data, total] = await getPaginationResult<Order>({
      repo: this.repo,
      select: OrderDto.Select,
      params,
      queryFields: ["orderStatuses", "totalPrice"],
      customQuery,
    });

    return { data: data.map(OrderDto.fromEntity), total, offset, limit };
  }

  async removeAsAdmin(id: string): Promise<void> {
    const order = await this.repo.findOne({
      where: { id },
      select: { id: true },
    });
    if (!order) throw new NotFoundException();

    await this.repo.remove(order);
    return;
  }
}
