import { Body, Controller, Param, Post } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBody,
  ApiCookieAuth,
  ApiCreatedResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { CreateBundleDto } from '../dto/create-bundle.dto';
import { Bundle } from '../entities/bundle.entity';
import { AuthType } from 'src/iam/enums';
import { Auth } from 'src/iam/decorators/auth.decorator';
import { UserRole } from 'src/users/enums';
import { Roles } from 'src/iam/authorization/decorators/roles/roles.decorator';
import { BundlesService } from '../bundles.service';

@Controller('admin/bundles')
@Auth(AuthType.Cookie, AuthType.Bearer)
@Roles(UserRole.ADMIN)
@ApiTags('Bundles')
export class BundlesAdminController {
  constructor(private readonly bundlesService: BundlesService) {}

  @Post('admin')
  @ApiCookieAuth()
  @ApiOperation({
    summary: 'Create a bundle by admin',
    operationId: 'createBundleAsAdmin',
  })
  @ApiBody({ type: CreateBundleDto })
  @ApiCreatedResponse({ type: Bundle })
  @ApiBadRequestResponse()
  @ApiUnauthorizedResponse()
  async createBundleAdmin(
    @Param('id') id: string,
    @Body() createBundleDto: CreateBundleDto,
  ): Promise<Bundle> {
    const dto = { ...createBundleDto };
    return this.bundlesService.createBundleAsAdmin(dto, id);
  }
}
