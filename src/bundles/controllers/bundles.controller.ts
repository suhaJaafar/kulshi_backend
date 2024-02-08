import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
} from "@nestjs/common";
import {
  ApiBody,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from "@nestjs/swagger";
import { BundlesService } from "@app/services/bundles.service";
import { CreateBundleDto } from "@app/dto/create-bundle.dto";
import { UpdateBundleDto } from "@app/dto/update-bundle.dto";
import { Bundle } from "@app/entities/bundle.entity";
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
  FindBundlesQueryDto,
  FindManyBundlesDto,
} from "@app/dto/find-bundles-query.dto";
import { ParseIntGenericPipe } from "@app/pipes";

@Controller("bundles")
@Auth(AuthType.Cookie, AuthType.Bearer)
@ApiTags(Tag.Bundles)
@ApiInternalServerErrorGenericResponse()
export class BundlesController {
  constructor(private readonly bundlesService: BundlesService) {}

  @Post()
  @Roles(UserRole.SHOP)
  @ApiOperation({
    summary: "Create a bundle",
    operationId: "createBundle",
  })
  @ApiBody({ type: CreateBundleDto })
  @ApiCreatedResponse({ type: Bundle })
  @ApiBadRequestGenericResponse()
  @ApiUnauthorizedGenericResponse()
  async createBundle(
    @Body() createBundleDto: CreateBundleDto,
    @ActiveUser() user: ActiveUserData,
  ): Promise<Bundle> {
    return this.bundlesService.createBundleAsShopOwner(createBundleDto, user);
  }

  @Patch("by-id/:id")
  @Roles(UserRole.SHOP)
  @ApiOperation({ summary: "Update a bundle", operationId: "updateBundleById" })
  @ApiParam({ name: "id", description: "Bundle ID" })
  @ApiBody({ type: UpdateBundleDto })
  @ApiOkResponse({ type: Bundle })
  @ApiBadRequestGenericResponse()
  @ApiNotFoundGenericResponse()
  @ApiUnauthorizedGenericResponse()
  async updateBundleById(
    @Param("id", ParseIntGenericPipe) id: number,
    @Body() updateBundleDto: UpdateBundleDto,
    @ActiveUser() user: ActiveUserData,
  ): Promise<Bundle> {
    return this.bundlesService.updateBundleAsShopOwner(
      id,
      updateBundleDto,
      user,
    );
  }

  @Get()
  @Auth(AuthType.None)
  @ApiOperation({ summary: "Get all bundles", operationId: "getBundles" })
  @ApiOkResponse({ type: FindManyBundlesDto })
  getBundles(
    @Query() params: FindBundlesQueryDto = {},
  ): Promise<FindManyResponse<Bundle>> {
    return this.bundlesService.findAll(params);
  }

  @Get("by-id/:id")
  @Auth(AuthType.None)
  @ApiOperation({
    summary: "Get a bundle by ID",
    operationId: "getBundleById",
  })
  @ApiOkResponse({ description: "Bundle fetched successfully", type: Bundle })
  @ApiNotFoundGenericResponse()
  async getBundleById(
    @Param("id", ParseIntGenericPipe) id: number,
  ): Promise<Bundle> {
    return this.bundlesService.findOneById(id);
  }

  @Delete("by-id/:id")
  @HttpCode(HttpStatus.NO_CONTENT)
  @Roles(UserRole.SHOP)
  @ApiOperation({
    summary: "Delete Bundle by ID",
    operationId: "deleteBundleById",
  })
  @ApiParam({ name: "id", type: Number })
  @ApiNoContentGenericResponse()
  @ApiNotFoundGenericResponse()
  @ApiBadRequestGenericResponse({ description: "Invalid ID in request" })
  @ApiUnauthorizedGenericResponse({ description: "Unauthorized" })
  async deleteBundleById(
    @Param("id", ParseIntGenericPipe) id: number,
    @ActiveUser() user: ActiveUserData,
  ): Promise<void> {
    await this.bundlesService.deleteBundleAsShopOwner(id, user);
    return;
  }
}
