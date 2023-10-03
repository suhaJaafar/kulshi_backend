import { Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import {
  ApiCookieAuth,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { Auth } from '../../iam/decorators/auth.decorator';
import { AuthType } from '../../iam/enums';
import { Roles } from '../../iam/authorization/decorators/roles/roles.decorator';
import { UserRole } from '../../users/enums';
import { SearchIndexService } from '../../search/services/search-index.service';

@Controller('admin/search/index')
@ApiTags('Search Admin')
@Auth(AuthType.Cookie, AuthType.Bearer)
@Roles(UserRole.ADMIN)
@ApiCookieAuth()
@ApiUnauthorizedResponse()
export class SearchIndexController {
  constructor(private readonly searchIndexService: SearchIndexService) {}

  @Post('shop')
  @HttpCode(HttpStatus.ACCEPTED)
  @ApiOperation({
    summary: 'Indexing all shops',
    operationId: 'indexShops',
  })
  async indexAllShops(): Promise<void> {
    await this.searchIndexService.indexAllShops();
    return;
  }

  @Post('service')
  @HttpCode(HttpStatus.ACCEPTED)
  @ApiOperation({
    summary: 'Indexing all services',
    operationId: 'indexServices',
  })
  async indexAllServices(): Promise<void> {
    await this.searchIndexService.indexAllServices();
    return;
  }

  @Post('bundle')
  @HttpCode(HttpStatus.ACCEPTED)
  @ApiOperation({
    summary: 'Indexing all bundles',
    operationId: 'indexBundles',
  })
  async indexAllBundles(): Promise<void> {
    await this.searchIndexService.indexAllBundles();
    return;
  }
}
