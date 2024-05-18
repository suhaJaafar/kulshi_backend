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

      if (params.status) {
        query.andWhere("orderStatus.status = :status", {
          status: params.status,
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

  async findHistoryOrdersAs(
    user: ActiveUserData,
    params: FindOrdersQueryDto,
  ): Promise<FindManyResponse<OrderDto>> {
    const { offset = 0, limit = 10 } = params;

    const customQuery = (query: SelectQueryBuilder<Order>) => {
      query.leftJoinAndSelect("query.orderStatuses", "orderStatus");

      query.andWhere("query.userId = :userId", { userId: user.sub });

      if (params.status && params.status.length > 0) {
        query.andWhere("orderStatus.status IN (:...status)", {
          status: params.status,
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
