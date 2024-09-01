import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Query,
} from "@nestjs/common";
import { NotificationsService } from "./notifications.service";
import { ApiOperation, ApiTags } from "@nestjs/swagger";
import {
  ActiveUser,
  ApiInternalServerErrorGenericResponse,
  Auth,
} from "@app/decorators";
import { AuthType, Tag } from "@app/enums";

@Controller("notifications")
@ApiTags(Tag.Notifications)
@Auth(AuthType.None)
@ApiInternalServerErrorGenericResponse()
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  @Get("send-test")
  async sendTestNotification(@Query("token") token: string) {
    await this.notificationsService.sendTestNotification(token);
  }

  @Post("update-fcm-token")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    operationId: "fcm",
    summary: "fcm",
  })
  async updateFcmToken(
    @ActiveUser() activeUser: ActiveUserData,
    @Body("token") token: string,
  ) {
    await this.updateFcmToken(activeUser, token);
  }

  @Post("broadcast-notification")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    operationId: "broadcastNotification",
    summary: "broadcast-notification",
  })
  async sendBroadcastNotification(
    @Body()
    {
      title,
      body,
    }: {
      title: string;
      body: string;
      data?: Record<string, string>;
    },
  ) {
    await this.notificationsService.sendBroadcastNotification(title, body);
  }
}
