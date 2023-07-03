import {
  Body,
  Controller,
  Delete,
  Get,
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
  ApiOkResponse,
  ApiOperation,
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
  @Roles(UserRole.ADMIN, UserRole.SHOP)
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

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.bundlesService.findOne(+id);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.bundlesService.remove(+id);
  }
}
