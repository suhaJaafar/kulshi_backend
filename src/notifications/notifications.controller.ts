import { Body, Controller, Get, Post } from "@nestjs/common";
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
  ApiInternalServerErrorGenericResponse,
  ApiUnauthorizedGenericResponse,
  Auth,
  Roles,
} from "@app/decorators";
import { AuthType, Tag, UserRole } from "@app/enums";
import {
  BroadcastNotificationDto,
  SaveUserDeviceDto,
} from "./dto/user-device.dto";
import { UserDeviceDetailsDto } from "./dto/user-device-details.dto";

@Controller("notifications")
@ApiTags(Tag.Notifications)
@ApiInternalServerErrorGenericResponse()
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  @Post("save-device-tokens")
  @Auth(AuthType.Bearer, AuthType.Cookie)
  @ApiUnauthorizedGenericResponse()
  @Roles(UserRole.Admin)
  @ApiOperation({
    summary: "Create device tokens",
    operationId: "createDeviceTokens",
  })
  @ApiBody({ type: SaveUserDeviceDto })
  @ApiCreatedResponse({ type: UserDeviceDetailsDto })
  @ApiBadRequestGenericResponse()
  @ApiUnauthorizedGenericResponse()
  async saveDeviceToken(
    @Body() dto: SaveUserDeviceDto,
    @ActiveUser() activeUser: ActiveUserData,
  ): Promise<UserDeviceDetailsDto> {
    return await this.notificationsService.save(dto, activeUser);
  }

  @Get("get-broadcast-notification")
  @Auth(AuthType.None)
  @ApiOperation({
    summary: "Get broadcast notification",
    operationId: "getBroadcasts",
  })
  @ApiUnauthorizedGenericResponse()
  async sendBroadcastNotification(@Body() dto: BroadcastNotificationDto) {
    await this.notificationsService.sendBroadcastNotification(dto);
  }
}
