import { AuthType, Tag, UserRole } from "@app/enums";
import { CreateOrderStatusDto } from "../dto/create-orderStatus.dto";
import { OrderStatusService } from "../services/orderStatus.service";
import {
  ApiBody,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from "@nestjs/swagger";
import {
  ApiBadRequestGenericResponse,
  ApiNotFoundGenericResponse,
  ApiUnauthorizedGenericResponse,
  Auth,
  Roles,
} from "@app/decorators";
import { Body, Controller, Param, Patch } from "@nestjs/common";
import { ParseIntGenericPipe } from "@app/pipes";
import { OrderStatus } from "../entities/orderStatus.entity";

@Controller("orderSstatus")
@ApiTags(Tag.OrderStatus)
@Auth(AuthType.Cookie, AuthType.Bearer)
export class OrderStatusController {
  constructor(private readonly orderStatusService: OrderStatusService) {}

  @Patch("by-id/:id")
  @Roles(UserRole.USER)
  @ApiOperation({
    summary: "Update Order by ID",
    operationId: "updateOrder",
  })
  @ApiParam({ name: "id", type: Number })
  @ApiBody({ type: CreateOrderStatusDto })
  @ApiOkResponse({ type: OrderStatus })
  @ApiNotFoundGenericResponse()
  @ApiBadRequestGenericResponse()
  @ApiUnauthorizedGenericResponse()
  update(
    @Param("id", ParseIntGenericPipe) id: number,
    @Body() createOrderStatusDto: CreateOrderStatusDto,
  ): Promise<OrderStatus> {
    return this.orderStatusService.updateStatus(id, createOrderStatusDto);
  }
}
