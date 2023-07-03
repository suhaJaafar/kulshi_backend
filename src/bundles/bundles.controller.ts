import {
  Body,
  Controller,
  Delete,
  Get,
  HttpStatus,
  HttpCode,
  NotFoundException,
  Param,
  ParseIntPipe,
  Patch,
  Post,
} from '@nestjs/common';
import { BundlesService } from './bundles.service';
import { CreateBundleDto } from './dto/create-bundle.dto';
import { UpdateBundleDto } from './dto/update-bundle.dto';
import { Bundle } from './entities/bundle.entity';
import { AuthType } from 'src/iam/enums';
import { Auth } from 'src/iam/decorators/auth.decorator';
import { Roles } from 'src/iam/authorization/decorators/roles/roles.decorator';
import { UserRole } from 'src/users/enums';
import {
  ApiBadRequestResponse,
  ApiBody,
  ApiCookieAuth,
  ApiCreatedResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiNoContentResponse,
  ApiParam,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { ActiveUserData } from 'src/iam/interfaces/active-user-data.interface';
import { ActiveUser } from 'src/iam/decorators/active-user.decorator';

@Controller('bundles')
@ApiTags('Bundles')
export class BundlesController {
  constructor(private readonly bundlesService: BundlesService) {}

  @Post()
  @Auth(AuthType.Cookie, AuthType.Bearer)
  @Roles(UserRole.SHOP)
  @ApiCookieAuth()
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  @ApiOperation({ summary: 'Create bundles', operationId: 'createBundles' })
  @ApiBody({ type: CreateBundleDto })
  @ApiCreatedResponse({ type: Bundle })
  @ApiBadRequestResponse({ description: 'Invalid request body' })
  @Post()
  @ApiBody({ type: CreateBundleDto })
  async createBundle(
    @Body() createBundleDto: CreateBundleDto,
    @ActiveUser() user: ActiveUserData,
  ): Promise<Bundle> {
    return this.bundlesService.create(createBundleDto, user);
  }

  @Patch('by-id/:id')
  @Auth(AuthType.Cookie, AuthType.Bearer)
  @Roles(UserRole.SHOP)
  @ApiCookieAuth()
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  @ApiOperation({ summary: 'Update a bundle', operationId: 'updateBundle' })
  @ApiParam({ name: 'id', description: 'Bundle ID' })
  @ApiBody({ type: UpdateBundleDto })
  @ApiOkResponse({ type: Bundle })
  @ApiBadRequestResponse({ description: 'Invalid request body' })
  @ApiNotFoundResponse({ description: 'Bundle not found' })
  async updateBundle(
    @Param('id') bundleId: string,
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
  @ApiOkResponse({ type: [Bundle] })
  getBundles(): Promise<Bundle[]> {
    return this.bundlesService.findAll();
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
  @Auth(AuthType.Cookie, AuthType.Bearer)
  @Roles(UserRole.SHOP)
  @ApiCookieAuth()
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  @ApiOperation({
    summary: 'Remove Bundle by id',
    operationId: 'removeBundle',
  })
  @ApiParam({ name: 'id', type: Number })
  @ApiNoContentResponse()
  @ApiNotFoundResponse({ description: 'Bundle not found' })
  @ApiBadRequestResponse({ description: 'Invalid ID in request' })
  async deleteBundle(@Param('id') id: number): Promise<void> {
    try {
      await this.bundlesService.delete(id);
    } catch (err) {
      throw new NotFoundException('Bundle not found');
    }
  }
}
