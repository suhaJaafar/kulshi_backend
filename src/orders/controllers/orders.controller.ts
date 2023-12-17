import {
  Controller,
  Get,
  Param,
  Delete,
  HttpCode,
  Post,
  Body,
  NotFoundException,
  Query,
  HttpStatus,
} from "@nestjs/common";
import { OrdersService } from "../services/orders.service";
import { AuthType, Tag, UserRole } from "@app/enums";
import {
  ActiveUser,
  ApiBadRequestGenericResponse,
  ApiNoContentGenericResponse,
  ApiNotFoundGenericResponse,
  Auth,
  Roles,
} from "@app/decorators";
import {
  ApiBody,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
  ApiUnauthorizedResponse,
} from "@nestjs/swagger";
import { CreateOrderDto } from "../dto/create-order.dto";
import { Order } from "../entities/order.entity";
import { ParseIntGenericPipe } from "@app/pipes";
import {
  FindManyOrdersDto,
  FindOrdersQueryDto,
} from "../dto/find-orders-query.dto";

@Controller("orders")
@ApiTags(Tag.Orders)
@Auth(AuthType.Cookie, AuthType.Bearer)
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Post()
  @ApiOperation({ summary: "Create orders", operationId: "createOrder" })
  @ApiBody({ type: CreateOrderDto })
  @ApiCreatedResponse({ type: Order })
  @ApiBadRequestGenericResponse()
  @Roles(UserRole.USER)
  @ApiUnauthorizedResponse()
  async create(
    @ActiveUser() activeUser: ActiveUserData,
    @Body() createOrderDto: CreateOrderDto,
  ) {
    return this.ordersService.create(activeUser, createOrderDto);
  }

  @Get()
  @ApiOperation({ summary: "Get all orders", operationId: "getOrders" })
  @ApiOkResponse({ type: FindManyOrdersDto })
  @Roles(UserRole.USER)
  async getOrders(
    @Query() params: FindOrdersQueryDto = {},
  ): Promise<FindManyResponse<Order>> {
    return this.ordersService.findAll(params);
  }

  @Get("by-id/:id")
  @ApiOperation({
    summary: "Get order by ID",
    operationId: "getOrderById",
  })
  @ApiParam({ name: "id", type: Number })
  @ApiOkResponse({ type: Order })
  @ApiNotFoundGenericResponse()
  @Roles(UserRole.USER)
  @ApiBadRequestGenericResponse()
  async getOrderById(
    @Param("id", ParseIntGenericPipe) id: number,
  ): Promise<Order> {
    const order = await this.ordersService.findOneById(id);
    if (!order) throw new NotFoundException();
    return order;
  }

  // @Delete("ownerOrder/:id")
  // @HttpCode(HttpStatus.NO_CONTENT)
  // @ApiOperation({
  //   summary: "Cancel Order by owner",
  //   operationId: "cancelOrder",
  // })
  // @ApiParam({ name: "id", type: Number })
  // @ApiNoContentGenericResponse()
  // @ApiNotFoundGenericResponse()
  // @ApiBadRequestGenericResponse()
  // @ApiUnauthorizedGenericResponse()
  // @Roles(UserRole.USER)
  // async deleteUnit(
  //   @ActiveUser() activeUser: ActiveUserData,
  //   @Param("id", ParseIntGenericPipe) id: number,
  // ): Promise<void> {
  //   await this.ordersService.cancel(id, activeUser);
  //   return;
  // }

  @Delete("by-id/:id")
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: "Remove Order by ID",
    operationId: "removeOrder",
  })
  @ApiParam({ name: "id", type: Number })
  @ApiNoContentGenericResponse()
  @ApiNotFoundGenericResponse()
  @ApiBadRequestGenericResponse()
  @Roles(UserRole.ADMIN, UserRole.SHOP)
  async delete(@Param("id", ParseIntGenericPipe) id: number): Promise<void> {
    await this.ordersService.remove(id);
    return;
  }
}
