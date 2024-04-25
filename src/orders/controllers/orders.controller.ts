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
  ApiInternalServerErrorGenericResponse,
  ApiNoContentGenericResponse,
  ApiNotFoundGenericResponse,
  ApiUnauthorizedGenericResponse,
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
import { ParseIntGenericPipe, ParseUUIDGenericPipe } from "@app/pipes";
import {
  FindManyOrdersDto,
  FindOrdersQueryDto,
} from "../dto/find-orders-query.dto";
import { OrderAsShopDto, OrderDto } from "../dto/order.dto";

@Controller("orders")
@ApiInternalServerErrorGenericResponse()
@ApiTags(Tag.Orders)
@Auth(AuthType.Cookie, AuthType.Bearer)
@ApiUnauthorizedGenericResponse()
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Post()
  @Roles(UserRole.Shop)
  @ApiOperation({ summary: "Create Order", operationId: "createOrder" })
  @ApiBody({ type: CreateOrderDto })
  @ApiCreatedResponse({ type: OrderAsShopDto })
  @ApiBadRequestGenericResponse()
  async create(
    @ActiveUser() activeUser: ActiveUserData,
    @Body() createOrderDto: CreateOrderDto,
  ) {
    return this.ordersService.create(activeUser, createOrderDto);
  }

  @Get()
  @Roles(UserRole.User)
  @ApiBadRequestGenericResponse()
  @ApiOperation({ summary: "Get all orders", operationId: "getOrders" })
  @ApiOkResponse({ type: FindManyOrdersDto })
  async getOrders(
    @Query() params: FindOrdersQueryDto = {},
  ): Promise<FindManyResponse<Order>> {
    return this.ordersService.findAll(params);
  }

  @Get("by-id/:id")
  @Roles(UserRole.User)
  @ApiOperation({
    summary: "Get order by ID",
    operationId: "getOrderById",
  })
  @ApiParam({ name: "id", type: String, format: "uuid" })
  @ApiOkResponse({ type: Order })
  @ApiNotFoundGenericResponse()
  @ApiBadRequestGenericResponse()
  async getOrderById(
    @Param("id", ParseUUIDGenericPipe) id: string,
  ): Promise<Order> {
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
  async delete(
    @Param("id", ParseUUIDGenericPipe) id: string,
    activeUser: ActiveUserData,
  ): Promise<void> {
    await this.ordersService.remove(id, activeUser);
    return;
  }
}
