import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Popularity } from './entities/popularity.entity';
import { Service } from 'src/services/entities/service.entity';
import { Shop } from 'src/shops/entities/shop.entity';
import { GetShopPopularityDto } from './dto/get-shop-popularity.dto';
import { PopularityFrequency } from './enum';
import { ShopsService } from 'src/shops/shops.service';
import { ServicesService } from 'src/services/services.service';


@Injectable()
export class PopularityService {
  constructor(
    @InjectRepository(Popularity)
    private readonly popularityRepository: Repository<Popularity>,
    private readonly shopsService: ShopsService,
    private readonly servicesService: ServicesService, //  @InjectRepository(Shop)
  ) // private readonly shopRepository: Repository<Shop>,// @InjectRepository(Service)//  private readonly serviceRepository: Repository<Service>,
  {}

  async getShopViews(
    id: string,
    frequency: PopularityFrequency,
  ): Promise<GetShopPopularityDto> {
    console.log(id, frequency);
    return {
      total: 10,
    };
  }

  async getServiceViews(
    id: number,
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

  async getWeeklyViews(target: Shop | Service): Promise<number> {
    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7); // Calculate one week ago from today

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
    const shop = await this.shopsService.findShopById(shopId);

    if (!shop) {
      return 0;
    }

    const weeklyViews = await this.getWeeklyViews(shop);
    return weeklyViews;
  }

  async getWeeklyServiceViews(serviceId: number): Promise<number> {
    const service = await this.servicesService.findServiceById(serviceId);
    if (!service) {
      return 0;
    }

    const weeklyViews = await this.getWeeklyViews(service);
    return weeklyViews;
  }
}
