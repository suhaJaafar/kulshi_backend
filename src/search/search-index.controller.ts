import { Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import {
  ApiCookieAuth,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { Auth } from '../iam/decorators/auth.decorator';
import { AuthType } from '../iam/enums';
import { Roles } from '../iam/authorization/decorators/roles/roles.decorator';
import { UserRole } from '../users/enums';
import { SearchService } from './search.service';

@Controller('search/index')
@ApiTags('Search')
@Auth(AuthType.Cookie, AuthType.Bearer)
@Roles(UserRole.ADMIN)
@ApiCookieAuth()
@ApiUnauthorizedResponse()
export class SearchIndexController {
  constructor(private readonly searchService: SearchService) {}

  @Post('shop')
  @HttpCode(HttpStatus.ACCEPTED)
  @ApiOperation({
    summary: 'Indexing all shops',
    operationId: 'indexShops',
  })
  async indexAllShops(): Promise<void> {
    await this.searchService.indexAllShops();
    return;
  }

  @Post('service')
  @HttpCode(HttpStatus.ACCEPTED)
  @ApiOperation({
    summary: 'Indexing all services',
    operationId: 'indexServices',
  })
  async indexAllServices(): Promise<void> {
    await this.searchService.indexAllServices();
    return;
  }

  @Post('bundle')
  @HttpCode(HttpStatus.ACCEPTED)
  @ApiOperation({
    summary: 'Indexing all bundles',
    operationId: 'indexBundles',
  })
  async indexAllBundles(): Promise<void> {
    await this.searchService.indexAllBundles();
    return;
  }
}
