import { CronJob } from 'cron';
import { Injectable } from '@nestjs/common';
import { BannersService } from './banners.service';

@Injectable()
export class BannerStatusJob {
  constructor(private readonly bannersService: BannersService) {}

  start(): void {
    const job = new CronJob('0 0 * * *', async () => {
      try {
        await this.updateBannerStatus();
      } catch (error) {
        console.error('Failed to update banner statuses:', error);
      }
    });

    job.start();
  }

  async updateBannerStatus(): Promise<void> {
    await this.bannersService.updateStatusForAllBasedOnExpiry();
  }
}
