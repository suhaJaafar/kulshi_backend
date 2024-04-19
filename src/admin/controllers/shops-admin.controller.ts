import {
  Body,
  Controller,
  Delete,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  UseInterceptors,
} from "@nestjs/common";
import {
  ApiBody,
  ApiCreatedResponse,
  ApiNotAcceptableResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from "@nestjs/swagger";
import { ShopsService } from "@app/services/shops.service";
import { AuthType, Tag, UserRole } from "@app/enums";
import { CreateShopDto } from "@app/dto/create-shop.dto";
import { Shop } from "@app/entities/shop.entity";
import { FilesInterceptor } from "@nestjs/platform-express";
import { UpdateShopDto } from "@app/dto/update-shop.dto";
import {
  ApiBadRequestGenericResponse,
  ApiInternalServerErrorGenericResponse,
  ApiNoContentGenericResponse,
  ApiNotFoundGenericResponse,
  ApiUnauthorizedGenericResponse,
  Auth,
  Roles,
} from "@app/decorators";
import { ParseUUIDGenericPipe } from "@app/pipes";
import { ShopInfoDto } from "@app/dto/shop-info.dto";

@Controller("admin/shops")
@Roles(UserRole.Admin)
@Auth(AuthType.Cookie, AuthType.Bearer)
@ApiTags(Tag.Admin)
@ApiUnauthorizedGenericResponse()
@ApiInternalServerErrorGenericResponse()
export class ShopsAdminController {
  constructor(private readonly shopsService: ShopsService) {}

  @Post()
  @ApiOperation({ summary: "Create shop", operationId: "createShop" })
  @ApiBody({ type: CreateShopDto })
  @ApiCreatedResponse({ type: Shop })
  @ApiBadRequestGenericResponse()
  @ApiNotAcceptableResponse()
  @UseInterceptors(FilesInterceptor("imageFiles"))
  async createShop(@Body() createShopDto: CreateShopDto) {
    return await this.shopsService.create(createShopDto);
  }

  @Patch("by-id/:id")
  @ApiOperation({ summary: "Update shop by Id", operationId: "updateShopById" })
  @ApiParam({ name: "id", type: String })
  @ApiBody({ type: UpdateShopDto })
  @ApiOkResponse({ type: ShopInfoDto })
  @ApiNotFoundGenericResponse()
  @ApiNotAcceptableResponse()
  @ApiBadRequestGenericResponse()
  async updateById(
    @Param("id") id: string,
    @Body() dto: UpdateShopDto,
  ): Promise<ShopInfoDto> {
    return this.shopsService.update(id, dto);
  }

  @Delete("by-id/:id")
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: "Remove shop by ID",
    operationId: "removeShop",
  })
  @ApiParam({ name: "id", type: String, format: "uuid" })
  @ApiNoContentGenericResponse()
  @ApiNotFoundGenericResponse()
  @ApiBadRequestGenericResponse()
  async removeShop(
    @Param("id", ParseUUIDGenericPipe) id: string,
  ): Promise<void> {
    await this.shopsService.remove(id);
    return;
  }
}
