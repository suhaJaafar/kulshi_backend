import { Injectable, NotFoundException } from '@nestjs/common';
import { ShopPopularity } from './entities/shop-popularity.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

@Injectable()
export class ShopPopularityService {
  constructor(
    @InjectRepository(ShopPopularity)
    private readonly shopPopularityRepository: Repository<ShopPopularity>,
  ) {}

  async increaseShopPopularity(shopId: string): Promise<void> {
    let popularity = await this.shopPopularityRepository.findOne({
      where: { shop: { id: shopId } },
    });
    if (!popularity) {
      popularity = new ShopPopularity();
      popularity.viewsTotal = 0;
      popularity.viewsWeekly = 0;
    } else {
      popularity.viewsTotal = (popularity.viewsTotal || 0) + 1;
    }

    await this.shopPopularityRepository.save(popularity);
  }

  async getShopPopularityById(
    shopId: string,
  ): Promise<ShopPopularity | undefined> {
    const shopPopularity = await this.shopPopularityRepository.findOne({
      where: { shop: { id: shopId } },
    });
    if (!shopPopularity) {
      throw new NotFoundException('ShopPopularity not found');
    }
    return shopPopularity;
  }
}
