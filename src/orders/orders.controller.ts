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
import { OrdersService } from "./orders.service";
import { AuthType, Tag, UserRole } from "@app/enums";
import {
  ActiveUser,
  ApiBadRequestGenericResponse,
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
import { CreateOrderDto } from "./dto/create-order.dto";
import { Order } from "./entities/order.entity";
import { ParseIntGenericPipe } from "@app/pipes";
import {
  FindManyOrdersDto,
  FindOrdersQueryDto,
} from "./dto/find-orders-query.dto";

@Controller("orders")
@ApiTags(Tag.Orders)
@Auth(AuthType.Cookie, AuthType.Bearer)
@Roles(UserRole.USER)
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Post()
  @ApiOperation({ summary: "Create orders", operationId: "createOrder" })
  @ApiBody({ type: CreateOrderDto })
  @ApiCreatedResponse({ type: Order })
  @ApiBadRequestGenericResponse()
  @ApiUnauthorizedResponse()
  create(
    @ActiveUser() activeUser: ActiveUserData,
    @Body() createOrderDto: CreateOrderDto,
  ) {
    return this.ordersService.create(activeUser, createOrderDto);
  }

  @Get()
  @ApiOperation({ summary: "Get all orders", operationId: "getOrders" })
  @ApiOkResponse({ type: FindManyOrdersDto })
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
  @ApiBadRequestGenericResponse()
  async getOrderById(
    @Param("id", ParseIntGenericPipe) id: number,
  ): Promise<Order> {
    const order = await this.ordersService.findOneById(id);
    if (!order) throw new NotFoundException();
    return order;
  }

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
  @ApiUnauthorizedGenericResponse()
  async deleteUnit(
    @ActiveUser() activeUser: ActiveUserData,
    @Param("id", ParseIntGenericPipe) id: number,
  ): Promise<void> {
    await this.ordersService.remove(id, activeUser);
    return;
  }
}
