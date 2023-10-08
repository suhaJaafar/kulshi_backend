import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  NotFoundException,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { BundlesService } from './bundles.service';
import { CreateBundleDto } from './dto/create-bundle.dto';
import { UpdateBundleDto } from './dto/update-bundle.dto';
import { Bundle } from './entities/bundle.entity';
import { AuthType } from '../iam/enums';
import { Auth } from '../iam/decorators/auth.decorator';
import { Roles } from '../iam/authorization/decorators/roles/roles.decorator';
import { UserRole } from '../users/enums';
import {
  ApiBadRequestResponse,
  ApiBody,
  ApiCookieAuth,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { ActiveUserData } from '../iam/interfaces/active-user-data.interface';
import { ActiveUser } from '../iam/decorators/active-user.decorator';
import {
  FindBundlesQueryDto,
  FindManyBundlesDto,
} from './dto/find-bundles-query.dto';
import { ViewService } from 'src/views/views.service';

@Controller('bundles')
@Auth(AuthType.Cookie, AuthType.Bearer)
@ApiTags('Bundles')
export class BundlesController {
  constructor(
    private readonly bundlesService: BundlesService,
    private readonly viewsService: ViewService,
  ) {}

  @Post()
  @Roles(UserRole.SHOP)
  @ApiCookieAuth()
  @ApiOperation({
    summary: 'Create a bundle by own shop',
    operationId: 'createBundleShop',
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

  @Patch('by-id/:id')
  @Roles(UserRole.SHOP)
  @ApiCookieAuth()
  @ApiOperation({ summary: 'Update a bundle', operationId: 'updateBundle' })
  @ApiParam({ name: 'id', description: 'Bundle ID' })
  @ApiBody({ type: UpdateBundleDto })
  @ApiOkResponse({ type: Bundle })
  @ApiBadRequestResponse()
  @ApiNotFoundResponse()
  @ApiUnauthorizedResponse()
  async updateBundle(
    @Param('id', ParseIntPipe) id: number,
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
  @ApiOperation({ summary: 'Get all bundle', operationId: 'getBundles' })
  @ApiOkResponse({ type: FindManyBundlesDto })
  getBundles(
    @Query() params: FindBundlesQueryDto = {},
  ): Promise<FindManyResponse<Bundle>> {
    return this.bundlesService.findAll(params);
  }

  @Get('by-id/:id')
  @Auth(AuthType.None)
  @ApiOperation({
    summary: 'Get a bundle by ID',
    operationId: 'getBundleById',
  })
  @ApiOkResponse({ description: 'Bundle fetched successfully', type: Bundle })
  @ApiNotFoundResponse({ description: 'Bundle not found' })
  async getBundleById(@Param('id', ParseIntPipe) id: number): Promise<Bundle> {
    const bundle = await this.bundlesService.findOneById(id);
    if (!bundle) throw new NotFoundException();
    if (bundle) {
      await this.viewsService.increaseTotalViews(bundle, {
        viewsTotal: 1,
        viewsWeekly: 1,
      });
    }
    return bundle;
  }

  @Delete('by-id/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @Roles(UserRole.SHOP)
  @ApiCookieAuth()
  @ApiOperation({
    summary: 'Remove Bundle by ID',
    operationId: 'removeBundle',
  })
  @ApiParam({ name: 'id', type: Number })
  @ApiNoContentResponse()
  @ApiNotFoundResponse({ description: 'Bundle not found' })
  @ApiBadRequestResponse({ description: 'Invalid ID in request' })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  async deleteBundle(
    @Param('id', ParseIntPipe) id: number,
    @ActiveUser() user: ActiveUserData,
  ): Promise<void> {
    await this.bundlesService.deleteBundleAsShopOwner(id, user);
    return;
  }
}
