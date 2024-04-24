import { Injectable, Logger } from "@nestjs/common";
import { BannersService } from "@app/services/banners.service";
import { Cron } from "@nestjs/schedule";

@Injectable()
export class BannerStatusJob {
  private readonly logger = new Logger(BannerStatusJob.name);

  constructor(private readonly bannersService: BannersService) {}

  @Cron("0 0 * * *")
  async handleCron() {
    try {
      await this.updateBannerStatus();
    } catch (error) {
      this.logger.error("Failed to update banner statuses:", error);
    }
  }

  async updateBannerStatus(): Promise<void> {
    await this.bannersService.updateStatusForAllBasedOnExpiry();
  }
}
