import { GetTotalViewsDto } from "@app/dto/get-total-views.dto";
import { Injectable, InternalServerErrorException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { MoreThanOrEqual, Repository } from "typeorm";
import { PlatformView } from "../entities/view.entity";

@Injectable()
export class ViewsService {
  constructor(
    @InjectRepository(PlatformView)
    private readonly repo: Repository<PlatformView>,
  ) {}

  // async getShopViews(id: string, since: Date): Promise<GetTotalViewsDto> {
  //   const total = await this.repo.count({
  //     where: {
  //       shop: { id },
  //       createdAt: MoreThanOrEqual(since),
  //     },
  //   });

  //   return { total };
  // }

  async getShopViews(id: string, since?: Date): Promise<GetTotalViewsDto> {
    const whereClause: {
      shop: { id: string };
      createdAt?: any;
    } = {
      shop: { id },
    };

    if (since) {
      whereClause.createdAt = MoreThanOrEqual(since);
    }

    const total = await this.repo.count({
      where: whereClause,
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

  async getCategoryViews(id: number, since?: Date): Promise<GetTotalViewsDto> {
    const whereClause: {
      category: { id: number };
      createdAt?: any;
    } = {
      category: { id },
    };

    if (since) {
      whereClause.createdAt = MoreThanOrEqual(since);
    }

    const total = await this.repo.count({
      where: whereClause,
    });

    return { total };
  }

  async recordViewOf<T extends { id: string } | { id: number }>(
    targets: Array<T>,
    type: "shop" | "service" | "bundle" | "category",
  ): Promise<void> {
    const views: PlatformView[] = [];

    targets.forEach((target) => {
      switch (type) {
        case "shop":
          views.push(PlatformView.create({ shop: target as any }));
          break;
        case "service":
          views.push(PlatformView.create({ service: target as any }));
          break;
        case "bundle":
          views.push(PlatformView.create({ bundle: target as any }));
          break;
        case "category":
          views.push(PlatformView.create({ category: target as any }));
          break;
      }
    });

    if (!views.length) {
      throw new InternalServerErrorException("Could not determine view target");
    }

    await this.repo.save(views);
  }
}
