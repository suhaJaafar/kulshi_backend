import { CronJob } from "cron";
import { Injectable, Logger } from "@nestjs/common";
import { UsersService } from "@app/services/users.service";

@Injectable()
export class DeleteUserJob {
  private readonly logger = new Logger(DeleteUserJob.name);

  constructor(private readonly usersService: UsersService) {}

  start(): void {
    const job = new CronJob("0 0 * * *", async () => {
      try {
        await this.usersService.hardDeleteOld();
      } catch (error) {
        this.logger.error("Failed to hard delete users:", error);
      }
    });

    job.start();
  }
}
