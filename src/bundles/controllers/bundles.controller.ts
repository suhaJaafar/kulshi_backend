import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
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
import { BundlesService } from "@app/services/bundles.service";
import { CreateBundleDto } from "@app/dto/create-bundle.dto";
import { UpdateBundleDto } from "@app/dto/update-bundle.dto";
import { Bundle } from "@app/entities/bundle.entity";
import { AuthType, UserRole } from "@app/enums";
import { ActiveUser, Auth, Roles } from "@app/decorators";
import {
  FindBundlesQueryDto,
  FindManyBundlesDto,
} from "@app/dto/find-bundles-query.dto";

@Controller("bundles")
@Auth(AuthType.Cookie, AuthType.Bearer)
@ApiTags("Bundles")
export class BundlesController {
  constructor(private readonly bundlesService: BundlesService) {}

  @Post()
  @Roles(UserRole.SHOP)
  @ApiOperation({
    summary: "Create a bundle by own shop",
    operationId: "createBundleShop",
  })
  @ApiBody({ type: CreateBundleDto })
  @ApiCreatedResponse({ type: Bundle })
  @ApiBadRequestResponse()
  @ApiUnauthorizedResponse()
  async createBundle(
    @Body() createBundleDto: CreateBundleDto,
    @ActiveUser() user: ActiveUserData,
  ): Promise<Bundle> {
    return this.bundlesService.createBundleAsShopOwner(createBundleDto, user);
  }

  @Patch("by-id/:id")
  @Roles(UserRole.SHOP)
  @ApiOperation({ summary: "Update a bundle", operationId: "updateBundle" })
  @ApiParam({ name: "id", description: "Bundle ID" })
  @ApiBody({ type: UpdateBundleDto })
  @ApiOkResponse({ type: Bundle })
  @ApiBadRequestResponse()
  @ApiNotFoundResponse()
  @ApiUnauthorizedResponse()
  async updateBundle(
    @Param("id", ParseIntPipe) id: number,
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
  @ApiOperation({ summary: "Get all bundle", operationId: "getBundles" })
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
  @ApiNotFoundResponse({ description: "Bundle not found" })
  async getBundleById(@Param("id", ParseIntPipe) id: number): Promise<Bundle> {
    return this.bundlesService.findOneById(id);
  }

  @Delete("by-id/:id")
  @HttpCode(HttpStatus.NO_CONTENT)
  @Roles(UserRole.SHOP)
  @ApiOperation({
    summary: "Remove Bundle by ID",
    operationId: "removeBundle",
  })
  @ApiParam({ name: "id", type: Number })
  @ApiNoContentResponse()
  @ApiNotFoundResponse({ description: "Bundle not found" })
  @ApiBadRequestResponse({ description: "Invalid ID in request" })
  @ApiUnauthorizedResponse({ description: "Unauthorized" })
  async deleteBundle(
    @Param("id", ParseIntPipe) id: number,
    @ActiveUser() user: ActiveUserData,
  ): Promise<void> {
    await this.bundlesService.deleteBundleAsShopOwner(id, user);
    return;
  }
}
