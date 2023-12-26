import { Injectable, Logger } from "@nestjs/common";
import { UsersService } from "@app/services/users.service";
import { Cron, CronExpression } from "@nestjs/schedule";
import { DURATION } from "src/common/constants/user.constants";

@Injectable()
export class TasksService {
  private lastExecution: Date;

  private readonly logger = new Logger(TasksService.name);
  constructor(private readonly usersService: UsersService) {
    this.lastExecution = new Date();
  }

  @Cron(CronExpression.EVERY_DAY_AT_2AM)
  handleCron() {
    const now = new Date();

    if (now.getTime() - this.lastExecution.getTime() > DURATION) {
      this.lastExecution = new Date();
      this.usersService.hardDeleteUsers();
    } else {
      this.logger.log("Not time to execute the method yet.");
    }
  }
}
