import {
  Auth,
  Roles,
  ApiNotFoundGenericResponse,
  ApiBadRequestGenericResponse,
  ApiUnauthorizedGenericResponse,
  ApiInternalServerErrorGenericResponse,
  ActiveUser,
} from "@app/decorators";
import { AuthType, Tag, UserRole } from "@app/enums";
import { ParseIntGenericPipe, ParseUUIDGenericPipe } from "@app/pipes";
import { Body, Controller, Param, Patch } from "@nestjs/common";
import {
  ApiOperation,
  ApiParam,
  ApiBody,
  ApiOkResponse,
  ApiTags,
} from "@nestjs/swagger";
import { UpdateSatusMessageDto } from "../dto/update-status-message.dto";
import { OrderStatus } from "../entities/orderStatus.entity";
import { OrderStatusService } from "../services/orderStatus.service";

@Controller("order-status")
@ApiTags(Tag.OrderStatus)
@Auth(AuthType.Cookie, AuthType.Bearer)
@ApiUnauthorizedGenericResponse()
@ApiInternalServerErrorGenericResponse()
export class OrderStatusController {
  constructor(private readonly orderStatusService: OrderStatusService) {}

  @Patch("accept/:id")
  @Roles(UserRole.Shop)
  @ApiOperation({
    summary: "Update Order To Accept by ID",
    operationId: "AcceptOrder",
  })
  @ApiParam({ name: "id", type: String })
  @ApiOkResponse({ type: OrderStatus })
  @ApiNotFoundGenericResponse()
  @ApiBadRequestGenericResponse()
  acceptOrder(
    @ActiveUser() activeUser: ActiveUserData,
    @Param("id", ParseUUIDGenericPipe) id: string,
  ): Promise<OrderStatus> {
    return this.orderStatusService.acceptOrder(id, activeUser);
  }

  @Patch("start/:id")
  @Roles(UserRole.Shop)
  @ApiOperation({
    summary: "Update Order To Start by ID",
    operationId: "StartOrder",
  })
  @ApiParam({ name: "id", type: String })
  @ApiOkResponse({ type: OrderStatus })
  @ApiNotFoundGenericResponse()
  @ApiBadRequestGenericResponse()
  @ApiUnauthorizedGenericResponse()
  startOrder(
    @Param("id", ParseUUIDGenericPipe) id: string,
    @ActiveUser() activeUser: ActiveUserData,
  ): Promise<OrderStatus> {
    return this.orderStatusService.startedOrder(id, activeUser);
  }

  @Patch("complete/:id")
  @Roles(UserRole.Shop)
  @ApiOperation({
    summary: "Update Order To Complete by ID",
    operationId: "CompleteOrder",
  })
  @ApiParam({ name: "id", type: String })
  @ApiOkResponse({ type: OrderStatus })
  @ApiNotFoundGenericResponse()
  @ApiBadRequestGenericResponse()
  @ApiUnauthorizedGenericResponse()
  completeOrder(
    @Param("id", ParseIntGenericPipe) id: string,
    activeUser: ActiveUserData,
  ): Promise<OrderStatus> {
    return this.orderStatusService.completedOrder(id, activeUser);
  }

  @Patch("cancel/:id")
  @Roles(UserRole.User)
  @ApiOperation({
    summary: "Update Order To Cancel by ID",
    operationId: "CancelOrder",
  })
  @ApiParam({ name: "id", type: String })
  @ApiBody({ type: UpdateSatusMessageDto })
  @ApiOkResponse({ type: OrderStatus })
  @ApiNotFoundGenericResponse()
  @ApiBadRequestGenericResponse()
  @ApiUnauthorizedGenericResponse()
  cancelOrder(
    @ActiveUser() activeUser: ActiveUserData,
    @Param("id", ParseIntGenericPipe) id: string,
    @Body() createStatusMessageDto: UpdateSatusMessageDto,
  ): Promise<OrderStatus> {
    return this.orderStatusService.cancelOrder(
      activeUser,
      id,
      createStatusMessageDto,
    );
  }

  @Patch("cancel/admin/:id")
  @Roles(UserRole.Admin)
  @ApiOperation({
    summary: "Update Order To Cancel by Admin",
    operationId: "CancleOrderAsAdmin",
  })
  @ApiParam({ name: "id", type: String })
  @ApiOkResponse({ type: OrderStatus })
  @ApiNotFoundGenericResponse()
  @ApiBadRequestGenericResponse()
  @ApiUnauthorizedGenericResponse()
  cancelOrderAsAdmin(
    @Param("id", ParseIntGenericPipe) id: string,
  ): Promise<OrderStatus> {
    return this.orderStatusService.cancelOrderAsAdmin(id);
  }

  @Patch("reject/:id")
  @Roles(UserRole.Shop)
  @ApiOperation({
    summary: "Update Order To Reject by ID",
    operationId: "rejectOrder",
  })
  @ApiParam({ name: "id", type: String })
  @ApiBody({ type: UpdateSatusMessageDto })
  @ApiOkResponse({ type: OrderStatus })
  @ApiNotFoundGenericResponse()
  @ApiBadRequestGenericResponse()
  @ApiUnauthorizedGenericResponse()
  rejectOrder(
    @ActiveUser() activeUser: ActiveUserData,
    @Param("id", ParseIntGenericPipe) id: string,
    @Body() createStatusMessageDto: UpdateSatusMessageDto,
  ): Promise<OrderStatus> {
    return this.orderStatusService.rejectOrder(
      id,
      createStatusMessageDto,
      activeUser,
    );
  }
}
