import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, MoreThanOrEqual } from 'typeorm';
import { Popularity } from './entities/popularity.entity';
import { Service } from 'src/services/entities/service.entity';
import { Shop } from 'src/shops/entities/shop.entity';
import { GetShopPopularityDto } from './dto/get-shop-popularity.dto';
import { DbTransactionService } from 'src/common/services/db-transaction';

@Injectable()
export class PopularityService {
  constructor(
    @InjectRepository(Popularity)
    private readonly popularityRepository: Repository<Popularity>,
    private readonly dbTransactionService: DbTransactionService,
  ) {}

  async getShopViews(id: string, from: Date): Promise<GetShopPopularityDto> {
    const total = await this.popularityRepository.count({
      where: {
        shop: { id },
        createdAt: MoreThanOrEqual(from),
      },
    });

    return { total };
  }

  async getServiceViews(id: number, from: Date): Promise<GetShopPopularityDto> {
    const total = await this.popularityRepository.count({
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
    const popularity = new Popularity();
    popularity.totalViews = query.viewsTotal || 0;
    popularity.viewsWeekly = query.viewsWeekly || 0;

    if (target instanceof Shop) {
      popularity.shop = target;
    } else if (target instanceof Service) {
      popularity.service = target;
    }

    await this.popularityRepository.save(popularity);
  }

  async getToViewsTotal(target: Shop | Service): Promise<number> {
    const queryBuilder = this.popularityRepository
      .createQueryBuilder('popularity')
      .select('SUM(popularity.totalViews)', 'totalViews');

    if (target instanceof Shop) {
      queryBuilder.where('popularity.shopId = :id', { id: target.id });
    } else if (target instanceof Service) {
      queryBuilder.where('popularity.serviceId = :id', { id: target.id });
    }

    const result = await queryBuilder.getRawOne();
    return result ? result.totalViews : 0;
  }

  async getWeeklyViews(target: Shop | Service): Promise<number> {
    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);

    const queryBuilder = this.popularityRepository
      .createQueryBuilder('popularity')
      .select('SUM(popularity.viewsWeekly)', 'weeklyViews');

    if (target instanceof Shop) {
      queryBuilder.where('popularity.shopId = :id', { id: target.id });
    } else if (target instanceof Service) {
      queryBuilder.where('popularity.serviceId = :id', { id: target.id });
    }

    queryBuilder.andWhere('popularity.createdAt >= :oneWeekAgo', {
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
