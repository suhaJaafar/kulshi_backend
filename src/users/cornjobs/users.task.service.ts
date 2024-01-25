import { Injectable, Logger } from "@nestjs/common";
import { UsersService } from "@app/services/users.service";
import { Cron, CronExpression } from "@nestjs/schedule";
import { USER_KEEPALIVE_DURATION } from "src/common/constants/user.constants";

@Injectable()
export class TasksService {
  private readonly logger: Logger = new Logger(TasksService.name);
  private lastExecution: Date;

  constructor(private readonly usersService: UsersService) {
    this.lastExecution = new Date();
  }

  @Cron(CronExpression.EVERY_DAY_AT_2AM)
  handleCron() {
    const now = new Date();

    if (
      now.getTime() - this.lastExecution.getTime() >
      USER_KEEPALIVE_DURATION
    ) {
      this.lastExecution = new Date();
      this.usersService.hardDeleteUsers().catch((error) => {
        this.logger.error(error);
      });
    }
  }
}
