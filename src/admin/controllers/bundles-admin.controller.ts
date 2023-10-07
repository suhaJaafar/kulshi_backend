import {
  Body,
  Controller,
  Delete,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Patch,
  Post,
} from '@nestjs/common';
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
import { CreateBundleDto } from '../../bundles/dto/create-bundle.dto';
import { Bundle } from '../../bundles/entities/bundle.entity';
import { AuthType } from 'src/iam/enums';
import { Auth } from 'src/iam/decorators/auth.decorator';
import { UserRole } from 'src/users/enums';
import { Roles } from 'src/iam/authorization/decorators/roles/roles.decorator';
import { BundlesService } from '../../bundles/bundles.service';
import { UpdateBundleAsAdminDto } from '../../bundles/dto/update-bundle.dto';

@Controller('admin/bundles')
@Auth(AuthType.Cookie, AuthType.Bearer)
@Roles(UserRole.ADMIN)
@ApiTags('Bundles Admin')
export class BundlesAdminController {
  constructor(private readonly bundlesService: BundlesService) {}

  @Post()
  @ApiCookieAuth()
  @ApiOperation({
    summary: 'Create a bundle by admin',
    operationId: 'createBundleAsAdmin',
  })
  @ApiBody({ type: CreateBundleDto })
  @ApiCreatedResponse({ type: Bundle })
  @ApiBadRequestResponse()
  @ApiUnauthorizedResponse()
  async createBundleAdmin(@Body() dto: CreateBundleDto): Promise<Bundle> {
    return this.bundlesService.create(dto);
  }

  @Patch('by-id/:id')
  @ApiCookieAuth()
  @ApiOperation({
    summary: 'Update a bundle',
    operationId: 'updateBundleAsAdmin',
  })
  @ApiParam({ name: 'id', description: 'Bundle ID' })
  @ApiBody({ type: UpdateBundleAsAdminDto })
  @ApiOkResponse({ type: Bundle })
  @ApiBadRequestResponse()
  @ApiNotFoundResponse()
  @ApiUnauthorizedResponse()
  async updateBundle(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateBundleAsAdminDto,
  ): Promise<Bundle> {
    return this.bundlesService.updateBundleAsAdmin(id, dto);
  }

  @Delete('by-id/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiCookieAuth()
  @ApiOperation({
    summary: 'Remove Bundle by ID',
    operationId: 'removeBundleAsAdmin',
  })
  @ApiParam({ name: 'id', type: Number })
  @ApiNoContentResponse()
  @ApiNotFoundResponse({ description: 'Bundle not found' })
  @ApiBadRequestResponse({ description: 'Invalid ID in request' })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  async deleteBundle(@Param('id', ParseIntPipe) id: number): Promise<void> {
    await this.bundlesService.delete(id);
    return;
  }
}
