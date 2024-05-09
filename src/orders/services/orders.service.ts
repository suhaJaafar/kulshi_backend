import { Injectable, NotFoundException } from "@nestjs/common";
import { FindOneOptions, Repository, SelectQueryBuilder } from "typeorm";
import { Order } from "../entities/order.entity";
import { InjectRepository } from "@nestjs/typeorm";
import { FindOrdersQueryDto } from "../dto/find-orders-query.dto";
import { getPaginationResult } from "@app/utils";
import { OrderDto } from "../dto/order.dto";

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
