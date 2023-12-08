import { Injectable, InternalServerErrorException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { MoreThanOrEqual, Repository } from "typeorm";
import { PlatformView } from "../entities/view.entity";
import { Service } from "@app/entities/service.entity";
import { Shop } from "@app/entities/shop.entity";
import { Bundle } from "@app/entities/bundle.entity";
import { Category } from "@app/entities/category.entity";
import { GetTotalViewsDto } from "@app/dto/get-total-views.dto";

@Injectable()
export class ViewsService {
  constructor(
    @InjectRepository(PlatformView)
    private readonly repo: Repository<PlatformView>,
  ) {}

  async getShopViews(id: string, since: Date): Promise<GetTotalViewsDto> {
    const total = await this.repo.count({
      where: {
        shop: { id },
        createdAt: MoreThanOrEqual(since),
      },
    });

    return { total };
  }

  async getServiceViews(id: number, since: Date): Promise<GetTotalViewsDto> {
    const total = await this.repo.count({
      where: {
        service: { id },
        createdAt: MoreThanOrEqual(since),
      },
    });

    return { total };
  }

  async getBundleViews(id: number, since: Date): Promise<GetTotalViewsDto> {
    const total = await this.repo.count({
      where: {
        bundle: { id },
        createdAt: MoreThanOrEqual(since),
      },
    });

    return { total };
  }

  async getCategoryViews(id: number, since: Date): Promise<GetTotalViewsDto> {
    const total = await this.repo.count({
      where: {
        category: { id },
        createdAt: MoreThanOrEqual(since),
      },
    });

    return { total };
  }

  async recordViewOf(
    targets: Array<Shop | Service | Bundle | Category>,
  ): Promise<void> {
    const views: PlatformView[] = [];

    targets.forEach((target) => {
      switch (true) {
        case target instanceof Shop:
          views.push(PlatformView.create({ shop: target as Shop }));
          break;
        case target instanceof Service:
          views.push(PlatformView.create({ service: target as Service }));
          break;
        case target instanceof Bundle:
          views.push(PlatformView.create({ bundle: target as Bundle }));
          break;
        case target instanceof Category:
          views.push(PlatformView.create({ category: target as Category }));
          break;
      }
    });

    if (!views.length) {
      throw new InternalServerErrorException("Could not determine view target");
    }

    await this.repo.save(views);
  }
}
