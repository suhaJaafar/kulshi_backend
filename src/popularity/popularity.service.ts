import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Popularity } from './entities/popularity.entity';
import { Service } from 'src/services/entities/service.entity';
import { Shop } from 'src/shops/entities/shop.entity';

@Injectable()
export class PopularityService {
  constructor(
    @InjectRepository(Popularity)
    private readonly popularityRepository: Repository<Popularity>,
    @InjectRepository(Shop)
    private readonly shopRepository: Repository<Shop>,
    // @InjectRepository(Service)
    // private readonly serviceRepository: Repository<Service>,
  ) {}

  async getShopViews(
    id: string,
    frequency: PopularityFrequency,
  ): Promise<GetShopPopularityDto> {
    console.log(id, frequency);
    return {
      total: 10,
    };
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

  async getWeeklyViews(
    target: Shop | Service,
    numberOfWeeks: number,
  ): Promise<{ weekStartDate: Date; weeklyViews: number }[]> {
    const weeklyViewsData: { weekStartDate: Date; weeklyViews: number }[] = [];

    for (let i = 0; i < numberOfWeeks; i++) {
      const currentDate = new Date();
      currentDate.setDate(currentDate.getDate() - i * 7);

      const queryBuilder = this.popularityRepository
        .createQueryBuilder('popularity')
        .select('SUM(popularity.viewsWeekly)', 'weeklyViews')
        .andWhere('popularity.createdAt >= :weekStartDate', {
          weekStartDate: currentDate,
        });

      if (target instanceof Shop) {
        queryBuilder.where('popularity.shopId = :id', { id: target.id });
      } else if (target instanceof Service) {
        queryBuilder.where('popularity.serviceId = :id', { id: target.id });
      }

      const result = await queryBuilder.getRawOne();
      weeklyViewsData.push({
        weekStartDate: currentDate,
        weeklyViews: result ? result.weeklyViews : 0,
      });
    }

    return weeklyViewsData;
  }
}
