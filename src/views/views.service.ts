import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, MoreThanOrEqual } from 'typeorm';
import { View } from './entities/view.entity';
import { Service } from 'src/services/entities/service.entity';
import { Shop } from 'src/shops/entities/shop.entity';
import { GetShopViewDto } from './dto/get-shop-view.dto';
import { GetBundleViewDto } from './dto/get-bundle-view.dto';
import { Bundle } from 'src/bundles/entities/bundle.entity';
import { GetCategoryViewDto } from './dto/get-category-view.dto';
import { Category } from 'src/categories/entities/category.entity';

@Injectable()
export class ViewService {
  constructor(
    @InjectRepository(View)
    private readonly viewRepository: Repository<View>,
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

  async getBundleViews(id: number, from: Date): Promise<GetBundleViewDto> {
    const total = await this.viewRepository.count({
      where: {
        bundle: { id },
        createdAt: MoreThanOrEqual(from),
      },
    });

    return { total };
  }

  async getCategoryViews(id: number, from: Date): Promise<GetCategoryViewDto> {
    const total = await this.viewRepository.count({
      where: {
        category: { id },
        createdAt: MoreThanOrEqual(from),
      },
    });

    return { total };
  }

  async increaseTotalViews(
    target: Shop | Service | Bundle | Category,
  ): Promise<void> {
    const view = new View();

    if (target instanceof Shop) {
      view.shop = target;
    } else if (target instanceof Service) {
      view.service = target;
    } else if (target instanceof Bundle) {
      view.bundle = target;
    } else if (target instanceof Category) {
      view.category = target;
    }

    await this.viewRepository.save(view);
  }
}
