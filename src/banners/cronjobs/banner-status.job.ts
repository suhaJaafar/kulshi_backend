import { CronJob } from "cron";
import { Injectable, Logger } from "@nestjs/common";
import { BannersService } from "@app/services/banners.service";

@Injectable()
export class BannerStatusJob {
  private readonly logger = new Logger(BannerStatusJob.name);
  constructor(private readonly bannersService: BannersService) {}

  start(): void {
    const job = new CronJob("0 0 * * *", async () => {
      try {
        await this.updateBannerStatus();
      } catch (error) {
        this.logger.error(`Failed to update banner statuses: ${error}`);
      }
    });

    job.start();
  }

  async updateBannerStatus(): Promise<void> {
    await this.bannersService.updateStatusForAllBasedOnExpiry();
  }
}
