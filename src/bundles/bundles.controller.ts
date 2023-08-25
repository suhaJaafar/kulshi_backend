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

@Controller('bundles')
@ApiCookieAuth()
@Auth(AuthType.Cookie, AuthType.Bearer)
@ApiTags('Bundles')
export class BundlesController {
  constructor(private readonly bundlesService: BundlesService) {}

  @Post()
  @Roles(UserRole.SHOP)
  @ApiOperation({ summary: 'Create bundles', operationId: 'createBundle' })
  @ApiBody({ type: CreateBundleDto })
  @ApiCreatedResponse({ type: Bundle })
  @ApiBadRequestResponse({ description: 'Invalid request body' })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  async createBundle(
    @Body() createBundleDto: CreateBundleDto,
    @ActiveUser() user: ActiveUserData,
  ): Promise<Bundle> {
    const dto = { ...createBundleDto };
    const isAdmin = user.roles.includes(UserRole.ADMIN);
    if (isAdmin) {
      return await this.bundlesService.createBundleAsAdmin(dto);
    }
    return await this.bundlesService.create(dto, user);
  }

  // async createBundle(
  //   @Body() createBundleDto: CreateBundleDto,
  //   @ActiveUser() user: ActiveUserData,
  // ): Promise<Bundle> {
  //   return this.bundlesService.create(createBundleDto, user);
  // }

  @Patch('by-id/:id')
  @Roles(UserRole.SHOP)
  @ApiOperation({ summary: 'Update a bundle', operationId: 'updateBundle' })
  @ApiParam({ name: 'id', description: 'Bundle ID' })
  @ApiBody({ type: UpdateBundleDto })
  @ApiOkResponse({ type: Bundle })
  @ApiBadRequestResponse({ description: 'Invalid request body' })
  @ApiNotFoundResponse({ description: 'Bundle not found' })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  async updateBundle(
    @Param('id', ParseIntPipe) bundleId: string,
    @Body() updateBundleDto: UpdateBundleDto,
    @ActiveUser() user: ActiveUserData,
  ): Promise<Bundle> {
    const id = Number(bundleId);
    const { sub: userId } = user;
    return this.bundlesService.update(id, updateBundleDto, userId);
  }

  @Get()
  @Auth(AuthType.None)
  @ApiOperation({ summary: 'Get all bundle', operationId: 'getBundles' })
  @ApiOkResponse({ type: FindManyBundlesDto })
  getBundles(
    @Query() params?: FindBundlesQueryDto,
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
    return this.bundlesService.findOneById(id);
  }

  @Delete('by-id/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @Roles(UserRole.SHOP)
  @ApiOperation({
    summary: 'Remove Bundle by id',
    operationId: 'removeBundle',
  })
  @ApiParam({ name: 'id', type: Number })
  @ApiNoContentResponse()
  @ApiNotFoundResponse({ description: 'Bundle not found' })
  @ApiBadRequestResponse({ description: 'Invalid ID in request' })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  async deleteBundle(@Param('id', ParseIntPipe) id: number): Promise<void> {
    await this.bundlesService.delete(id);
  }
}
