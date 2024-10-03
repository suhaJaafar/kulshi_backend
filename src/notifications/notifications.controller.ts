import { Body, Controller, Post } from "@nestjs/common";
import { NotificationsService } from "./notifications.service";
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
import {
  BroadcastNotificationDto,
  CreateUserDeviceDto,
} from "./dto/user-device.dto";
import { UserDevice } from "./entities/user-device.entity";

@Controller("notifications")
@ApiTags(Tag.Notifications)
@Auth(AuthType.Bearer, AuthType.Cookie)
@ApiInternalServerErrorGenericResponse()
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  @Post("user-devices")
  @Roles(UserRole.User)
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
  ): Promise<UserDevice> {
    return await this.notificationsService.registerDevice(dto, activeUser);
  }

  @Post("broadcast")
  @Roles(UserRole.Admin)
  @ApiOperation({
    summary: "Broadcast notification",
    operationId: "broadcast",
  })
  @ApiUnauthorizedGenericResponse()
  async broadcast(@Body() dto: BroadcastNotificationDto) {
    await this.notificationsService.sendBroadcastNotification(dto);
  }
}
