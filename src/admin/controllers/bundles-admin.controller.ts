import {
  Body,
  Controller,
  Delete,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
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
import {
  CreateBundleAsAdminDto,
  CreateBundleDto,
} from "@app/dto/create-bundle.dto";
import { Bundle } from "@app/entities/bundle.entity";
import { AuthType, Tag, UserRole } from "@app/enums";
import { BundlesService } from "@app/services/bundles.service";
import { UpdateBundleAsAdminDto } from "@app/dto/update-bundle.dto";
import {
  ApiBadRequestGenericResponse,
  ApiInternalServerErrorGenericResponse,
  ApiNoContentGenericResponse,
  ApiNotFoundGenericResponse,
  ApiUnauthorizedGenericResponse,
  Auth,
  Roles,
} from "@app/decorators";
import { ParseIntGenericPipe } from "@app/pipes";
import { BundleDto } from "@app/dto/bundle.dto";

@Controller("admin/bundles")
@Auth(AuthType.Cookie, AuthType.Bearer)
@Roles(UserRole.Admin)
@ApiTags(Tag.Admin)
@ApiInternalServerErrorGenericResponse()
export class BundlesAdminController {
  constructor(private readonly bundlesService: BundlesService) {}

  @Post()
  @ApiOperation({
    summary: "Create a bundle as admin",
    operationId: "createBundleAsAdmin",
  })
  @ApiBody({ type: CreateBundleDto })
  @ApiCreatedResponse({ type: Bundle })
  @ApiBadRequestGenericResponse()
  @ApiNotAcceptableResponse()
  @ApiUnauthorizedGenericResponse()
  async createBundleAdmin(
    @Body() { shopId, ...dto }: CreateBundleAsAdminDto,
  ): Promise<BundleDto> {
    return await this.bundlesService.create(shopId, dto, true);
  }

  @Patch("by-id/:id")
  @ApiOperation({
    summary: "Update a bundle",
    operationId: "updateBundleAsAdmin",
  })
  @ApiParam({ name: "id", type: "integer", description: "Bundle ID" })
  @ApiBody({ type: UpdateBundleAsAdminDto })
  @ApiOkResponse({ type: BundleDto })
  @ApiBadRequestGenericResponse()
  @ApiNotFoundGenericResponse()
  @ApiUnauthorizedGenericResponse()
  async updateBundle(
    @Param("id", ParseIntGenericPipe) id: number,
    @Body() dto: UpdateBundleAsAdminDto,
  ): Promise<BundleDto> {
    return this.bundlesService.updateBundleAsAdmin({ ...dto, id });
  }

  @Delete("by-id/:id")
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: "Delete Bundle by ID",
    operationId: "deleteBundleAsAdmin",
  })
  @ApiParam({ name: "id", type: "integer" })
  @ApiNoContentGenericResponse()
  @ApiNotFoundGenericResponse()
  @ApiBadRequestGenericResponse({ description: "Invalid ID in request" })
  @ApiUnauthorizedGenericResponse({ description: "Unauthorized" })
  async deleteBundle(
    @Param("id", ParseIntGenericPipe) id: number,
  ): Promise<void> {
    await this.bundlesService.deleteById(id);
    return;
  }
}
