import { Controller, Get, Param, Delete, Post, Body } from "@nestjs/common";
import { OrdersService } from "./orders.service";
import { AuthType, UserRole } from "@app/enums";
import { Auth, Roles } from "@app/decorators";
import {
  ApiBadRequestResponse,
  ApiBody,
  ApiCreatedResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from "@nestjs/swagger";
import { CreateOrderDto } from "./dto/create-order.dto";
import { Order } from "./entities/order.entity";

@Controller("orders")
@ApiTags("Orders")
@Auth(AuthType.Cookie, AuthType.Bearer)
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Post()
  @Roles(UserRole.SHOP)
  @ApiOperation({ summary: "Create orders", operationId: "createOrder" })
  @ApiBody({ type: CreateOrderDto })
  @ApiCreatedResponse({ type: Order })
  @ApiBadRequestResponse()
  @ApiUnauthorizedResponse()
  create(@Body() createOrderDto: CreateOrderDto) {
    return this.ordersService.create(createOrderDto);
  }

  @Get()
  findAll() {
    return this.ordersService.findAll();
  }

  @Get(":id")
  findOne(@Param("id") id: string) {
    return this.ordersService.findOne(+id);
  }

  @Delete(":id")
  remove(@Param("id") id: string) {
    return this.ordersService.remove(+id);
  }
}
