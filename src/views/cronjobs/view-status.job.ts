import { Shop } from "@app/entities/shop.entity";
import { Logger } from "@nestjs/common";
import { Cron } from "@nestjs/schedule";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";

export class ViewStatusJob {
  private readonly logger = new Logger(ViewStatusJob.name);

  constructor(
    @InjectRepository(Shop)
    private readonly shopRepository: Repository<Shop>,
  ) {}

  @Cron("0 */6 * * *")
  async updateShopViewCounts(): Promise<void> {
    this.logger.log("Running updateShopViewCounts");
    try {
      const shops = await this.shopRepository.find();

      for (const shop of shops) {
        const viewCount = await this.shopRepository.count({
          where: { id: shop.id },
        });
        shop.viewCount = viewCount;
        await this.shopRepository.save(shop);
      }
    } catch (error) {
      this.logger.error("Error in updateShopViewCounts:", error);
    }
  }
}
