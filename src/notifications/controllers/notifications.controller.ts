import { Body, Controller, Post } from "@nestjs/common";
import { NotificationsService } from "../services/notifications.service";
import {
  ApiBody,
  ApiCreatedResponse,
  ApiOperation,
  ApiTags,
} from "@nestjs/swagger";
import {
  ActiveUser,
  ApiBadRequestGenericResponse,
  ApiConflictGenericResponse,
  ApiInternalServerErrorGenericResponse,
  ApiUnauthorizedGenericResponse,
  Auth,
  Roles,
} from "@app/decorators";
import { AuthType, Tag, UserRole } from "@app/enums";
import { CreateUserDeviceDto } from "@app/dto/create-user-device.dto";
import { BroadcastNotificationDto } from "@app/dto/broadcast-notification.dto";
import { SendTestNotificationDto } from "@app/dto/send-test-notification.dto";

@Controller("notifications")
@ApiTags(Tag.Notifications)
@ApiInternalServerErrorGenericResponse()
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  @Post("user-devices")
  @Roles(UserRole.User)
  @Auth(AuthType.Bearer, AuthType.Cookie)
  @ApiOperation({
    summary: "Register user device",
    operationId: "registerUserDevice",
  })
  @ApiBody({ type: CreateUserDeviceDto })
  @ApiCreatedResponse()
  @ApiBadRequestGenericResponse()
  @ApiUnauthorizedGenericResponse()
  @ApiConflictGenericResponse()
  async registerUserDevice(
    @Body() dto: CreateUserDeviceDto,
    @ActiveUser() activeUser: ActiveUserData,
  ): Promise<void> {
    await this.notificationsService.registerDevice(dto, activeUser);
  }

  @Post("guest-devices")
  @ApiOperation({
    summary: "Register guest device",
    operationId: "registerGuestDevice",
  })
  @Auth(AuthType.None)
  @ApiBody({ type: CreateUserDeviceDto })
  @ApiCreatedResponse()
  @ApiBadRequestGenericResponse()
  @ApiConflictGenericResponse()
  async registerGuestDevice(@Body() dto: CreateUserDeviceDto): Promise<void> {
    await this.notificationsService.registerDeviceForGuest(dto);
  }

  @Post("broadcast")
  @Roles(UserRole.Admin)
  @Auth(AuthType.Bearer, AuthType.Cookie)
  @ApiOperation({
    summary: "Broadcast notification",
    operationId: "broadcast",
  })
  @ApiUnauthorizedGenericResponse()
  async broadcast(@Body() dto: BroadcastNotificationDto) {
    await this.notificationsService.sendBroadcastNotification(dto);
  }

  @Post("send-test-notification")
  @Roles(UserRole.Admin)
  @Auth(AuthType.Bearer, AuthType.Cookie)
  @ApiOperation({
    summary: "Send test notification",
    operationId: "sendTestNotification",
  })
  @ApiUnauthorizedGenericResponse()
  async sendTestNotification(@Body() dto: SendTestNotificationDto) {
    await this.notificationsService.sendTestNotification(dto);
  }
}
