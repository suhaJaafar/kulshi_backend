import { Category } from "@app/entities/category.entity";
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
    @InjectRepository(Category)
    private readonly categoryRepository: Repository<Category>,
  ) {}

  // NOTE: Run the cron job once every day at 00:00
  @Cron("0 0 * * *")
  async updateShopViewCounts(): Promise<void> {
    this.logger.log("Updating shop view counts");
    try {
      await this.shopRepository.query(`
          UPDATE shop
          SET "viewCount" = (
              SELECT COUNT(*)
              FROM view
              WHERE view."shopId" = shop.id
          );
        `);
      this.logger.log("Shop view counts updated!");
    } catch (error) {
      this.logger.error("Error in updateShopViewCounts:", error);
    }
  }

  // NOTE: Run the cron job once every day at 00:00
  @Cron("0 0 * * *")
  async updateCategoryViewCounts(): Promise<void> {
    this.logger.log("Updating category view counts");
    try {
      await this.categoryRepository.query(`
          UPDATE category
          SET "viewCount" = (
              SELECT COUNT(*)
              FROM view
              WHERE view."categoryId" = category.id
          );
        `);
      this.logger.log("Category view counts updated!");
    } catch (error) {
      this.logger.error("Error in updateCategoryViewCounts:", error);
    }
  }
}
