import {
  ActiveUser,
  ApiBadRequestGenericResponse,
  ApiInternalServerErrorGenericResponse,
  ApiNoContentGenericResponse,
  ApiNotFoundGenericResponse,
  ApiUnauthorizedGenericResponse,
  Auth,
  Roles,
} from "@app/decorators";
import { AuthType, Tag, UserRole } from "@app/enums";
import { ParseUUIDGenericPipe } from "@app/pipes";
import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  NotFoundException,
  Param,
  Patch,
  Query,
} from "@nestjs/common";
import {
  ApiBody,
  ApiConflictResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from "@nestjs/swagger";
import {
  FindManyOrdersDto,
  FindOrdersQueryDto,
} from "../dto/find-orders-query.dto";
import { OrderStatusDto } from "../dto/order-status.dto";
import { OrderTerminationDto } from "../dto/order-termination.dto";
import { OrderDto } from "../dto/order.dto";
import { OrderStatusService } from "../services/orderStatus.service";
import { OrdersService } from "../services/orders.service";

@Controller("orders")
@ApiTags(Tag.Orders)
@Auth(AuthType.Cookie, AuthType.Bearer)
@ApiUnauthorizedGenericResponse()
@ApiInternalServerErrorGenericResponse()
export class OrdersController {
  constructor(
    private readonly ordersService: OrdersService,
    private readonly orderStatusService: OrderStatusService,
  ) {}

  @Get()
  @Roles(UserRole.User)
  @ApiOperation({
    summary: "Get all orders",
    operationId: "getOrders",
  })
  @ApiBadRequestGenericResponse()
  @ApiOkResponse({ type: FindManyOrdersDto })
  async getOrders(
    @ActiveUser() user: ActiveUserData,
    @Query() params: FindOrdersQueryDto = {},
  ): Promise<FindManyResponse<OrderDto>> {
    return this.ordersService.findOrderHistory(user, params);
  }

  @Get("shop-orders")
  @Roles(UserRole.Shop)
  @ApiOperation({
    summary: "Get all shop orders",
    operationId: "getShopOrders",
  })
  @ApiBadRequestGenericResponse()
  @ApiOkResponse({ type: FindManyOrdersDto })
  async getShopOrders(
    @ActiveUser() user: ActiveUserData,
    @Query() params: FindOrdersQueryDto = {},
  ): Promise<FindManyResponse<OrderDto>> {
    return this.ordersService.findOrderHistory(user, params, true);
  }

  @Get("by-id/:id")
  @Roles(UserRole.User)
  @ApiOperation({
    summary: "Get order by ID",
    operationId: "getOrderById",
  })
  @ApiParam({ name: "id", type: String, format: "uuid" })
  @ApiOkResponse({ type: OrderDto })
  @ApiNotFoundGenericResponse()
  @ApiBadRequestGenericResponse()
  async getOrderById(
    @Param("id", ParseUUIDGenericPipe) id: string,
  ): Promise<OrderDto> {
    const order = await this.ordersService.findOneById(id);
    if (!order) throw new NotFoundException();
    return order;
  }

  @Delete("by-id/:id")
  @Roles(UserRole.Admin)
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiUnauthorizedGenericResponse()
  @ApiOperation({
    summary: "Remove Order by ID",
    operationId: "removeOrderById",
  })
  @ApiParam({ name: "id", type: String, format: "uuid" })
  @ApiNoContentGenericResponse()
  @ApiNotFoundGenericResponse()
  @ApiBadRequestGenericResponse()
  async delete(@Param("id", ParseUUIDGenericPipe) id: string): Promise<void> {
    await this.ordersService.removeAsAdmin(id);
    return;
  }

  @Patch(":id/accept")
  @Roles(UserRole.User)
  @ApiOperation({
    summary: "Accept an order by ID",
    operationId: "acceptOrder",
  })
  @ApiParam({ name: "id", type: String })
  @ApiOkResponse({ type: OrderStatusDto })
  @ApiNotFoundGenericResponse()
  @ApiBadRequestGenericResponse()
  @ApiConflictResponse()
  acceptOrder(
    @Param("id", ParseUUIDGenericPipe) id: string,
    @ActiveUser() activeUser: ActiveUserData,
  ): Promise<OrderStatusDto> {
    return this.orderStatusService.acceptOrder(id, activeUser);
  }

  @Patch(":id/start")
  @Roles(UserRole.Shop)
  @ApiOperation({
    summary: "Start an order by ID",
    operationId: "startOrder",
  })
  @ApiParam({ name: "id", type: String })
  @ApiOkResponse({ type: OrderStatusDto })
  @ApiNotFoundGenericResponse()
  @ApiBadRequestGenericResponse()
  @ApiConflictResponse()
  startOrder(
    @Param("id", ParseUUIDGenericPipe) id: string,
    @ActiveUser() activeUser: ActiveUserData,
  ): Promise<OrderStatusDto> {
    return this.orderStatusService.startOrder(id, activeUser);
  }

  @Patch(":id/complete")
  @Roles(UserRole.Shop)
  @ApiOperation({
    summary: "Complete an order by ID",
    operationId: "completeOrder",
  })
  @ApiParam({ name: "id", type: String })
  @ApiOkResponse({ type: OrderStatusDto })
  @ApiNotFoundGenericResponse()
  @ApiBadRequestGenericResponse()
  @ApiConflictResponse()
  completeOrder(
    @Param("id", ParseUUIDGenericPipe) id: string,
    @ActiveUser() activeUser: ActiveUserData,
  ): Promise<OrderStatusDto> {
    return this.orderStatusService.completedOrder(id, activeUser);
  }

  @Patch(":id/cancel")
  @Roles(UserRole.Shop)
  @ApiOperation({
    summary: "Cancel Order by ID",
    operationId: "cancelOrder",
  })
  @ApiParam({ name: "id", type: String })
  @ApiBody({ type: OrderTerminationDto })
  @ApiOkResponse({ type: OrderStatusDto })
  @ApiNotFoundGenericResponse()
  @ApiBadRequestGenericResponse()
  @ApiConflictResponse()
  cancelOrder(
    @Param("id", ParseUUIDGenericPipe) id: string,
    @Body() dto: OrderTerminationDto,
    @ActiveUser() activeUser: ActiveUserData,
  ): Promise<OrderStatusDto> {
    return this.orderStatusService.cancelOrder(activeUser, {
      orderId: id,
      terminationReason: dto.terminationReason,
    });
  }

  @Patch(":id/cancel-as-admin")
  @Roles(UserRole.Admin)
  @ApiOperation({
    summary: "Update Order To Cancel by Admin",
    operationId: "cancleOrderAsAdmin",
  })
  @ApiParam({ name: "id", type: String })
  @ApiOkResponse({ type: OrderStatusDto })
  @ApiNotFoundGenericResponse()
  @ApiBadRequestGenericResponse()
  @ApiConflictResponse()
  cancelOrderAsAdmin(
    @Param("id", ParseUUIDGenericPipe) id: string,
  ): Promise<OrderStatusDto> {
    return this.orderStatusService.cancelOrderAsAdmin(id);
  }

  @Patch(":id/reject")
  @Roles(UserRole.User)
  @ApiOperation({
    summary: "Update Order To Reject by ID",
    operationId: "rejectOrder",
  })
  @ApiParam({ name: "id", type: String })
  @ApiBody({ type: OrderTerminationDto })
  @ApiOkResponse({ type: OrderStatusDto })
  @ApiNotFoundGenericResponse()
  @ApiBadRequestGenericResponse()
  @ApiConflictResponse()
  rejectOrder(
    @Param("id", ParseUUIDGenericPipe) id: string,
    @Body() dto: OrderTerminationDto,
    @ActiveUser() activeUser: ActiveUserData,
  ): Promise<OrderStatusDto> {
    return this.orderStatusService.rejectOrder(activeUser, {
      orderId: id,
      terminationReason: dto.terminationReason,
    });
  }
}
