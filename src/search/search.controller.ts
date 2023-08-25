import { Controller, Get, Post, Query } from '@nestjs/common';
import { SearchService } from './search.service';
import {
  ApiBearerAuth,
  ApiExcludeEndpoint,
  ApiOkResponse,
  ApiOperation,
  ApiQuery,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { Auth } from 'src/iam/decorators/auth.decorator';
import { AuthType } from 'src/iam/enums';
import { Roles } from 'src/iam/authorization/decorators/roles/roles.decorator';
import { UserRole } from 'src/users/enums';
import { FindManyShopsDto } from 'src/shops/dto/find-shops-query.dto';
import { FindManyServicesDto } from 'src/services/dto/find-services-query.dto';
import { FindManyBundlesDto } from 'src/bundles/dto/find-bundles-query.dto';

@Controller('search')
@ApiTags('Search')
export class SearchController {
  constructor(private readonly searchService: SearchService) {}

  @Get('/shop')
  @Auth(AuthType.None)
  @ApiOperation({
    summary: 'Get all shops matching the provided query',
    operationId: 'searchShops',
  })
  @ApiOkResponse({ type: FindManyShopsDto })
  @ApiQuery({ name: 'query', required: true, description: 'Search query' })
  @ApiQuery({
    name: 'offset',
    required: false,
    type: Number,
    description: 'Page number',
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    type: Number,
    description: 'Number of items per page',
  })
  async searchShop(
    @Query('query') query: string,
    @Query('offset') offset?: number,
    @Query('limit') limit?: number,
  ) {
    const parsedOffset =
      offset && !isNaN(offset) && offset >= 1 ? Math.floor(offset) : 1;
    const parsedLimit =
      limit && !isNaN(limit) && limit >= 1 ? Math.floor(limit) : 10;

    return this.searchService.searchShops(query, parsedOffset, parsedLimit);
  }

  @Post('/index/shop')
  @ApiExcludeEndpoint(true)
  @Auth(AuthType.Cookie, AuthType.Bearer)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({
    summary:
      'Indexing all shops (fetch all shops from our database to algolia service to be able to search in it )',
    operationId: 'indexShops',
  })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  async indexAllShops(): Promise<void> {
    await this.searchService.indexAllShops();
  }

  @Get('/service')
  @Auth(AuthType.None)
  @ApiOperation({
    summary: 'Get all services matching the provided query',
    operationId: 'searchServices',
  })
  @ApiOkResponse({ type: FindManyServicesDto })
  @ApiQuery({ name: 'query', required: true, description: 'Search query' })
  @ApiQuery({
    name: 'offset',
    required: false,
    type: Number,
    description: 'Page number',
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    type: Number,
    description: 'Number of items per page',
  })
  async searchServive(
    @Query('query') query: string,
    @Query('offset') offset?: number,
    @Query('limit') limit?: number,
  ) {
    const parsedOffset =
      offset && !isNaN(offset) && offset >= 1 ? Math.floor(offset) : 1;
    const parsedLimit =
      limit && !isNaN(limit) && limit >= 1 ? Math.floor(limit) : 10;

    return this.searchService.searchServices(query, parsedOffset, parsedLimit);
  }

  @Post('/index/service')
  @ApiExcludeEndpoint(true)
  @Auth(AuthType.Cookie, AuthType.Bearer)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({
    summary:
      'Indexing all services (fetch all services from our database to algolia service to be able to search in it )',
    operationId: 'indexServices',
  })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  async indexAllServices(): Promise<void> {
    await this.searchService.indexAllServices();
  }

  @Get('bundle')
  @Auth(AuthType.None)
  @ApiOperation({
    summary: 'Get all bundle matching the provided query',
    operationId: 'searchBundles',
  })
  @ApiOkResponse({ type: FindManyBundlesDto })
  @ApiQuery({ name: 'query', required: true, description: 'Search query' })
  @ApiQuery({
    name: 'offset',
    required: false,
    type: Number,
    description: 'offset number',
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    type: Number,
    description: 'Number of items per page',
  })
  async searchBundle(
    @Query('query') query: string,
    @Query('offset') offset?: number,
    @Query('limit') limit?: number,
  ) {
    const parsedOffset =
      offset && !isNaN(offset) && offset >= 1 ? Math.floor(offset) : 1;
    const parsedLimit =
      limit && !isNaN(limit) && limit >= 1 ? Math.floor(limit) : 10;

    return this.searchService.searchBundles(query, parsedOffset, parsedLimit);
  }

  @Post('/index/bundle')
  // @ApiExcludeEndpoint()
  @ApiBearerAuth()
  @Auth(AuthType.Cookie, AuthType.Bearer)
  @Roles(UserRole.ADMIN)
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  @ApiOperation({
    summary:
      'Indexing all bundles (fetch all bundles from our database to algolia service to be able to search in it )',
    operationId: 'indexBundles',
  })
  async indexAllBundles(): Promise<void> {
    await this.searchService.indexAllBundles();
  }
}
