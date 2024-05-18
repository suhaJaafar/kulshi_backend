import { Controller, Get, Query } from "@nestjs/common";
import { ApiOkResponse, ApiOperation, ApiTags } from "@nestjs/swagger";
import { SearchService } from "@app/services/search.service";
import { ApiInternalServerErrorGenericResponse, Auth } from "@app/decorators";
import { AuthType, Tag } from "@app/enums";
import { FindManyShopsDto } from "@app/dto/find-shops-query.dto";
import { FindManyServicesDto } from "@app/dto/find-services-query.dto";
import { FindManyBundlesDto } from "@app/dto/find-bundles-query.dto";
import {
  SearchQueryDto,
  SearchQueryLocationDto,
} from "@app/dto/search-query.dto";
import { FindManyFaqsDto } from "@app/dto/find-faqs-query.dto";

@Controller("search")
@ApiTags(Tag.Search)
@Auth(AuthType.None)
@ApiInternalServerErrorGenericResponse()
export class SearchController {
  constructor(private readonly searchService: SearchService) {}

  @Get("shop")
  @ApiOperation({
    summary: "Get all shops matching the provided query",
    operationId: "searchShops",
  })
  @ApiOkResponse({ type: FindManyShopsDto })
  async searchShopsV1(@Query() params: SearchQueryLocationDto) {
    return this.searchService.searchShops(params);
  }

  @Get("service")
  @ApiOperation({
    summary: "Get all services matching the provided query",
    operationId: "searchServices",
  })
  @ApiOkResponse({ type: FindManyServicesDto })
  async searchServices(@Query() params: SearchQueryLocationDto) {
    return this.searchService.searchServices(params);
  }

  @Get("bundle")
  @ApiOperation({
    summary: "Get all bundle matching the provided query",
    operationId: "searchBundles",
  })
  @ApiOkResponse({ type: FindManyBundlesDto })
  async searchBundles(@Query() params: SearchQueryLocationDto) {
    return this.searchService.searchBundles(params);
  }

  @Get("faq")
  @ApiOperation({
    summary: "Get all FAQs matching the provided query",
    operationId: "searchFAQs",
  })
  @ApiOkResponse({ type: FindManyFaqsDto })
  async searchFAQs(@Query() params: SearchQueryDto) {
    return this.searchService.searchFAQs(params);
  }
}
