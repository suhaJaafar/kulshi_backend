import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseBoolPipe,
  Patch,
  Post,
  Query,
} from "@nestjs/common";
import {
  ApiBody,
  ApiCreatedResponse,
  ApiNotAcceptableResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiTags,
} from "@nestjs/swagger";
import { BundlesService } from "@app/services/bundles.service";
import { CreateBundleDto } from "@app/dto/create-bundle.dto";
import { UpdateBundleDto } from "@app/dto/update-bundle.dto";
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
import { BundleDto } from "@app/dto/bundle.dto";

@Controller("bundles")
@Auth(AuthType.Cookie, AuthType.Bearer)
@ApiTags(Tag.Bundles)
@ApiInternalServerErrorGenericResponse()
export class BundlesController {
  constructor(private readonly bundlesService: BundlesService) {}

  @Post()
  @Roles(UserRole.Shop)
  @ApiOperation({
    summary: "Create a bundle",
    operationId: "createBundle",
  })
  @ApiBody({ type: CreateBundleDto })
  @ApiCreatedResponse({ type: BundleDto })
  @ApiBadRequestGenericResponse()
  @ApiUnauthorizedGenericResponse()
  async createBundle(
    @Body() createBundleDto: CreateBundleDto,
    @ActiveUser() user: ActiveUserData,
  ): Promise<BundleDto> {
    return this.bundlesService.createBundleAsShopOwner(createBundleDto, user);
  }

  @Patch("by-id/:id")
  @Roles(UserRole.Shop)
  @ApiOperation({ summary: "Update a bundle", operationId: "updateBundleById" })
  @ApiParam({ name: "id", type: "integer", description: "Bundle ID" })
  @ApiBody({ type: UpdateBundleDto })
  @ApiOkResponse({ type: BundleDto })
  @ApiBadRequestGenericResponse()
  @ApiNotFoundGenericResponse()
  @ApiUnauthorizedGenericResponse()
  async updateBundleById(
    @Param("id", ParseIntGenericPipe) id: number,
    @Body() dto: UpdateBundleDto,
    @ActiveUser() user: ActiveUserData,
  ): Promise<BundleDto> {
    return this.bundlesService.updateBundleAsShopOwner({
      ...dto,
      id,
      userId: user.sub,
    });
  }

  @Get()
  @Auth(AuthType.None)
  @ApiOperation({ summary: "Get all bundles", operationId: "getBundles" })
  @ApiOkResponse({ type: FindManyBundlesDto })
  getBundles(
    @Query() params: FindBundlesQueryDto = {},
  ): Promise<FindManyResponse<BundleDto>> {
    return this.bundlesService.findAll(params);
  }

  @Get("by-id/:id")
  @Auth(AuthType.None)
  @ApiOperation({
    summary: "Get a bundle by ID",
    operationId: "getBundleById",
  })
  @ApiParam({ name: "id", type: "integer" })
  @ApiOkResponse({
    description: "Bundle fetched successfully",
    type: BundleDto,
  })
  @ApiNotFoundGenericResponse()
  async getBundleById(
    @Param("id", ParseIntGenericPipe) id: number,
  ): Promise<BundleDto> {
    return this.bundlesService.findOneById(id);
  }

  @Get("owned")
  @Roles(UserRole.Shop)
  @Auth(AuthType.Cookie, AuthType.Bearer)
  @ApiOperation({
    summary: "Get own shop bundles",
    operationId: "getOwnShopBundles",
  })
  @ApiQuery({ name: "withInactive", type: Boolean, required: false })
  @ApiOkResponse({ type: BundleDto, isArray: true })
  @ApiUnauthorizedGenericResponse()
  getOwnShopServices(
    @ActiveUser() user: ActiveUserData,
    @Query("withInactive", new ParseBoolPipe({ optional: true }))
    withInactive = true,
  ): Promise<BundleDto[]> {
    return this.bundlesService.findOwnShopBundles(user, withInactive);
  }

  @Delete("by-id/:id")
  @HttpCode(HttpStatus.NO_CONTENT)
  @Roles(UserRole.Shop)
  @ApiOperation({
    summary: "Delete Bundle by ID",
    operationId: "deleteBundleById",
  })
  @ApiParam({ name: "id", type: "integer" })
  @ApiNoContentGenericResponse()
  @ApiNotFoundGenericResponse()
  @ApiNotAcceptableResponse()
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
