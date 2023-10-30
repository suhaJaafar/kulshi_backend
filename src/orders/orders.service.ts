import { Injectable, InternalServerErrorException } from "@nestjs/common";
import { Repository } from "typeorm";
import { Order } from "./entities/order.entity";
import { InjectRepository } from "@nestjs/typeorm";
import { CreateOrderDto } from "./dto/create-order.dto";
import { conflictBoundary } from "@app/utils";
import { CloudinaryService } from "@app/vendors/cloudinary";
import { DbTransactionService } from "@app/services/db-transaction.service";
@Injectable()
export class OrdersService {
  constructor(
    @InjectRepository(Order)
    private readonly repo: Repository<Order>,
    private readonly cloudinaryService: CloudinaryService,
    private readonly dbTransactionService: DbTransactionService,
  ) {}

  async create({ ...dto }: CreateOrderDto): Promise<Order> {
    const newOrder = Order.create({
      ...dto,
    });
    try {
      return await this.repo.save(newOrder);
    } catch (err) {
      conflictBoundary(err);
      throw new InternalServerErrorException(err);
    }
  }

  findAll() {
    return `This action returns all orders`;
  }

  findOne(id: number) {
    return `This action returns a #${id} order`;
  }

  remove(id: number) {
    return `This action removes a #${id} order`;
  }
}
