import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, MoreThanOrEqual } from 'typeorm';
import { View } from './entities/view.entity';
import { Service } from 'src/services/entities/service.entity';
import { Shop } from 'src/shops/entities/shop.entity';
import { GetShopViewDto } from './dto/get-shop-view.dto';
import { DbTransactionService } from 'src/common/services/db-transaction';

@Injectable()
export class ViewService {
  constructor(
    @InjectRepository(View)
    private readonly viewRepository: Repository<View>,
    private readonly dbTransactionService: DbTransactionService,
  ) {}

  async getShopViews(id: string, from: Date): Promise<GetShopViewDto> {
    const total = await this.viewRepository.count({
      where: {
        shop: { id },
        createdAt: MoreThanOrEqual(from),
      },
    });

    return { total };
  }

  async getServiceViews(id: number, from: Date): Promise<GetShopViewDto> {
    const total = await this.viewRepository.count({
      where: {
        service: { id },
        createdAt: MoreThanOrEqual(from),
      },
    });

    return { total };
  }

  async increaseTotalViews(
    target: Shop | Service,
    query: { viewsTotal: number; viewsWeekly: number },
  ): Promise<void> {
    const view = new View();
    view.totalViews = query.viewsTotal || 0;
    view.viewsWeekly = query.viewsWeekly || 0;

    if (target instanceof Shop) {
      view.shop = target;
    } else if (target instanceof Service) {
      view.service = target;
    }

    await this.viewRepository.save(view);
  }

  async getToViewsTotal(target: Shop | Service): Promise<number> {
    const queryBuilder = this.viewRepository
      .createQueryBuilder('view')
      .select('SUM(view.totalViews)', 'totalViews');

    if (target instanceof Shop) {
      queryBuilder.where('view.shopId = :id', { id: target.id });
    } else if (target instanceof Service) {
      queryBuilder.where('view.serviceId = :id', { id: target.id });
    }

    const result = await queryBuilder.getRawOne();
    return result ? result.totalViews : 0;
  }

  async getWeeklyViews(target: Shop | Service): Promise<number> {
    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);

    const queryBuilder = this.viewRepository
      .createQueryBuilder('view')
      .select('SUM(view.viewsWeekly)', 'weeklyViews');

    if (target instanceof Shop) {
      queryBuilder.where('view.shopId = :id', { id: target.id });
    } else if (target instanceof Service) {
      queryBuilder.where('view.serviceId = :id', { id: target.id });
    }

    queryBuilder.andWhere('view.createdAt >= :oneWeekAgo', {
      oneWeekAgo,
    });

    const result = await queryBuilder.getRawOne();
    return result ? result.weeklyViews : 0;
  }

  async getWeeklyShopViews(shopId: string): Promise<number> {
    return this.dbTransactionService.runInTransaction(async (runner) => {
      const shop = await runner.manager.findOne(Shop, {
        where: { id: shopId },
      });

      if (!shop) {
        return 0;
      }

      const weeklyViews = await this.getWeeklyViews(shop);
      return weeklyViews;
    });
  }

  async getWeeklyServiceViews(serviceId: number): Promise<number> {
    return this.dbTransactionService.runInTransaction(async (runner) => {
      const service = await runner.manager.findOne(Service, {
        where: { id: serviceId },
      });
      if (!service) {
        return 0;
      }

      const weeklyViews = await this.getWeeklyViews(service);
      return weeklyViews;
    });
  }
}
