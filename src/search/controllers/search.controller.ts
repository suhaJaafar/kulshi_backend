import { Controller, Get, Query } from '@nestjs/common';
import { SearchService } from '../services/search.service';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Auth } from 'src/iam/decorators/auth.decorator';
import { AuthType } from 'src/iam/enums';
import { FindManyShopsDto } from 'src/shops/dto/find-shops-query.dto';
import { FindManyServicesDto } from 'src/services/dto/find-services-query.dto';
import { FindManyBundlesDto } from 'src/bundles/dto/find-bundles-query.dto';
import { SearchQueryDto } from '../dto/search-query.dto';

@Controller('search')
@ApiTags('Search')
@Auth(AuthType.None)
export class SearchController {
  constructor(private readonly searchService: SearchService) {}

  @Get('shop')
  @ApiOperation({
    summary: 'Get all shops matching the provided query',
    operationId: 'searchShops',
  })
  @ApiOkResponse({ type: FindManyShopsDto })
  async searchShops(@Query() params: SearchQueryDto) {
    return this.searchService.searchShops(params);
  }

  @Get('service')
  @ApiOperation({
    summary: 'Get all services matching the provided query',
    operationId: 'searchServices',
  })
  @ApiOkResponse({ type: FindManyServicesDto })
  async searchServices(@Query() params: SearchQueryDto) {
    return this.searchService.searchServices(params);
  }

  @Get('bundle')
  @ApiOperation({
    summary: 'Get all bundle matching the provided query',
    operationId: 'searchBundles',
  })
  @ApiOkResponse({ type: FindManyBundlesDto })
  async searchBundles(@Query() params: SearchQueryDto) {
    return this.searchService.searchBundles(params);
  }
}
