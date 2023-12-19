import {
  Auth,
  Roles,
  ApiNotFoundGenericResponse,
  ApiBadRequestGenericResponse,
  ApiUnauthorizedGenericResponse,
  ActiveUser,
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
export class OrderStatusController {
  constructor(private readonly orderStatusService: OrderStatusService) {}

  @Patch("accept/:id")
  @Roles(UserRole.USER)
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
    @Param("id", ParseIntGenericPipe) id: number,
  ): Promise<OrderStatus> {
    return this.orderStatusService.acceptOrder(id);
  }

  @Patch("start/:id")
  @Roles(UserRole.USER)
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
    @Param("id", ParseIntGenericPipe) id: number,
  ): Promise<OrderStatus> {
    return this.orderStatusService.startedOrder(id);
  }

  @Patch("complete/:id")
  @Roles(UserRole.USER)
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
    @Param("id", ParseIntGenericPipe) id: number,
  ): Promise<OrderStatus> {
    return this.orderStatusService.completedOrder(id);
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

  // @Patch("by-id/:id")
  // @Roles(UserRole.USER)
  // @ApiOperation({
  //   summary: "Update Order by ID",
  //   operationId: "updateOrder",
  // })
  // @ApiParam({ name: "id", type: Number })
  // @ApiBody({ type: CreateOrderStatusDto })
  // @ApiOkResponse({ type: OrderStatus })
  // @ApiNotFoundGenericResponse()
  // @ApiBadRequestGenericResponse()
  // @ApiUnauthorizedGenericResponse()
  // update(
  //   @Param("id", ParseIntGenericPipe) id: number,
  //   @Body() createOrderStatusDto: CreateOrderStatusDto,
  // ): Promise<OrderStatus> {
  //   return this.orderStatusService.updateStatus(id, createOrderStatusDto);
  // }
}
