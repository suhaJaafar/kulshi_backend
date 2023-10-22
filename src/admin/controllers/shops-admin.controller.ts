import {
  Body,
  Controller,
  Delete,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  UseInterceptors,
} from "@nestjs/common";
import {
  ApiBadRequestResponse,
  ApiBody,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
  ApiUnauthorizedResponse,
} from "@nestjs/swagger";
import { ShopsService } from "@app/services/shops.service";
import { AuthType, UserRole } from "@app/enums";
import { CreateShopDto } from "@app/dto/create-shop.dto";
import { Shop } from "@app/entities/shop.entity";
import { FilesInterceptor } from "@nestjs/platform-express";
import { UpdateShopDto } from "@app/dto/update-shop.dto";
import { Auth, Roles } from "@app/decorators";

@Controller("admin/shops")
@Roles(UserRole.ADMIN)
@Auth(AuthType.Cookie, AuthType.Bearer)
@ApiUnauthorizedResponse()
@ApiTags("Shops")
export class ShopsAdminController {
  constructor(private readonly shopsService: ShopsService) {}

  @Post()
  @ApiOperation({ summary: "Create shop", operationId: "createShop" })
  @ApiBody({ type: CreateShopDto })
  @ApiCreatedResponse({ type: Shop })
  @ApiBadRequestResponse()
  @UseInterceptors(FilesInterceptor("imageFiles"))
  async createShop(@Body() createShopDto: CreateShopDto) {
    return await this.shopsService.create(createShopDto);
  }

  @Patch("by-id/:id")
  @ApiOperation({ summary: "Update shop by Id", operationId: "updateShopById" })
  @ApiParam({ name: "id", type: String })
  @ApiBody({ type: UpdateShopDto })
  @ApiOkResponse({ type: Shop })
  @ApiNotFoundResponse()
  @ApiBadRequestResponse()
  async updateById(
    @Param("id") id: string,
    @Body() dto: UpdateShopDto,
  ): Promise<Shop> {
    return this.shopsService.update(id, dto);
  }

  @Delete("by-id/:id")
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: "Remove shop by ID",
    operationId: "removeShop",
  })
  @ApiParam({ name: "id", type: String, format: "uuid" })
  @ApiNoContentResponse()
  @ApiNotFoundResponse()
  @ApiBadRequestResponse()
  async removeShop(@Param("id", ParseUUIDPipe) id: string): Promise<void> {
    await this.shopsService.remove(id);
    return;
  }
}
