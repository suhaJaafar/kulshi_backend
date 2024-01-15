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

@Controller("admin/bundles")
@Auth(AuthType.Cookie, AuthType.Bearer)
@Roles(UserRole.ADMIN)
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
  @ApiUnauthorizedGenericResponse()
  async createBundleAdmin(
    @Body() dto: CreateBundleAsAdminDto,
  ): Promise<Bundle> {
    return this.bundlesService.create(dto);
  }

  @Patch("by-id/:id")
  @ApiOperation({
    summary: "Update a bundle",
    operationId: "updateBundleAsAdmin",
  })
  @ApiParam({ name: "id", description: "Bundle ID" })
  @ApiBody({ type: UpdateBundleAsAdminDto })
  @ApiOkResponse({ type: Bundle })
  @ApiBadRequestGenericResponse()
  @ApiNotFoundGenericResponse()
  @ApiUnauthorizedGenericResponse()
  async updateBundle(
    @Param("id", ParseIntGenericPipe) id: number,
    @Body() dto: UpdateBundleAsAdminDto,
  ): Promise<Bundle> {
    return this.bundlesService.updateBundleAsAdmin(id, dto);
  }

  @Delete("by-id/:id")
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: "Delete Bundle by ID",
    operationId: "deleteBundleAsAdmin",
  })
  @ApiParam({ name: "id", type: Number })
  @ApiNoContentGenericResponse()
  @ApiNotFoundGenericResponse()
  @ApiBadRequestGenericResponse({ description: "Invalid ID in request" })
  @ApiUnauthorizedGenericResponse({ description: "Unauthorized" })
  async deleteBundle(
    @Param("id", ParseIntGenericPipe) id: number,
  ): Promise<void> {
    await this.bundlesService.delete(id);
    return;
  }
}
