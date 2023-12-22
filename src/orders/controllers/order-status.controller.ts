import {
  Auth,
  Roles,
  ApiNotFoundGenericResponse,
  ApiBadRequestGenericResponse,
  ApiUnauthorizedGenericResponse,
  ActiveUser,
  ApiInternalServerErrorGenericResponse,
} from "@app/decorators";
import { AuthType, Tag, UserRole } from "@app/enums";
import { ParseIntGenericPipe } from "@app/pipes";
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
@ApiInternalServerErrorGenericResponse()
export class OrderStatusController {
  constructor(private readonly orderStatusService: OrderStatusService) {}

  @Patch("accept/:id")
  @Roles(UserRole.SHOP)
  @ApiOperation({
    summary: "Update Order To Accept by ID",
    operationId: "updateOrderToAccept",
  })
  @ApiParam({ name: "id", type: Number })
  @ApiOkResponse({ type: OrderStatus })
  @ApiNotFoundGenericResponse()
  @ApiBadRequestGenericResponse()
  @ApiUnauthorizedGenericResponse()
  acceptOrder(
    @ActiveUser() activeUser: ActiveUserData,
    @Param("id", ParseIntGenericPipe) id: number,
  ): Promise<OrderStatus> {
    return this.orderStatusService.acceptOrder(id, activeUser);
  }

  @Patch("start/:id")
  @Roles(UserRole.SHOP)
  @ApiOperation({
    summary: "Update Order To Start by ID",
    operationId: "updateOrderToStart",
  })
  @ApiParam({ name: "id", type: Number })
  @ApiOkResponse({ type: OrderStatus })
  @ApiNotFoundGenericResponse()
  @ApiBadRequestGenericResponse()
  @ApiUnauthorizedGenericResponse()
  startOrder(
    @ActiveUser() activeUser: ActiveUserData,

    @Param("id", ParseIntGenericPipe) id: number,
  ): Promise<OrderStatus> {
    return this.orderStatusService.startedOrder(id, activeUser);
  }

  @Patch("complete/:id")
  @Roles(UserRole.SHOP)
  @ApiOperation({
    summary: "Update Order To Complete by ID",
    operationId: "updateOrderToComplete",
  })
  @ApiParam({ name: "id", type: Number })
  @ApiOkResponse({ type: OrderStatus })
  @ApiNotFoundGenericResponse()
  @ApiBadRequestGenericResponse()
  @ApiUnauthorizedGenericResponse()
  completeOrder(
    @ActiveUser() activeUser: ActiveUserData,

    @Param("id", ParseIntGenericPipe) id: number,
  ): Promise<OrderStatus> {
    return this.orderStatusService.completedOrder(id, activeUser);
  }

  @Patch("cancel/:id")
  @Roles(UserRole.USER)
  @ApiOperation({
    summary: "Update Order To Cancel by ID",
    operationId: "updateOrderToCancel",
  })
  @ApiParam({ name: "id", type: Number })
  @ApiBody({ type: UpdateSatusMessageDto })
  @ApiOkResponse({ type: OrderStatus })
  @ApiNotFoundGenericResponse()
  @ApiBadRequestGenericResponse()
  @ApiUnauthorizedGenericResponse()
  cancelOrder(
    @ActiveUser() activeUser: ActiveUserData,
    @Param("id", ParseIntGenericPipe) id: number,
    @Body() createStatusMessageDto: UpdateSatusMessageDto,
  ): Promise<OrderStatus> {
    return this.orderStatusService.cancelOrder(
      id,
      activeUser,
      createStatusMessageDto,
    );
  }

  @Patch("reject/:id")
  @Roles(UserRole.SHOP)
  @ApiOperation({
    summary: "Update Order To Reject by ID",
    operationId: "updateOrderToReject",
  })
  @ApiParam({ name: "id", type: Number })
  @ApiBody({ type: UpdateSatusMessageDto })
  @ApiOkResponse({ type: OrderStatus })
  @ApiNotFoundGenericResponse()
  @ApiBadRequestGenericResponse()
  @ApiUnauthorizedGenericResponse()
  rejectOrder(
    @ActiveUser() activeUser: ActiveUserData,
    @Param("id", ParseIntGenericPipe) id: number,
    @Body() createStatusMessageDto: UpdateSatusMessageDto,
  ): Promise<OrderStatus> {
    return this.orderStatusService.rejectOrder(
      id,
      activeUser,
      createStatusMessageDto,
    );
  }
}
