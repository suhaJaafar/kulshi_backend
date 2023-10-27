import { Controller, HttpCode, HttpStatus, Post } from "@nestjs/common";
import {
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from "@nestjs/swagger";
import { AuthType, UserRole } from "@app/enums";
import { SearchIndexService } from "@app/services/search-index.service";
import { Auth, Roles } from "@app/decorators";

@Controller("admin/search/index")
@ApiTags("Search")
@Auth(AuthType.Cookie, AuthType.Bearer)
@Roles(UserRole.ADMIN)
@ApiUnauthorizedResponse()
export class SearchIndexController {
  constructor(private readonly searchIndexService: SearchIndexService) {}

  @Post("shop")
  @HttpCode(HttpStatus.ACCEPTED)
  @ApiOperation({
    summary: "Indexing all shops",
    operationId: "indexShops",
  })
  async indexAllShops(): Promise<void> {
    await this.searchIndexService.indexAllShops();
    return;
  }

  @Post("service")
  @HttpCode(HttpStatus.ACCEPTED)
  @ApiOperation({
    summary: "Indexing all services",
    operationId: "indexServices",
  })
  async indexAllServices(): Promise<void> {
    await this.searchIndexService.indexAllServices();
    return;
  }

  @Post("bundle")
  @HttpCode(HttpStatus.ACCEPTED)
  @ApiOperation({
    summary: "Indexing all bundles",
    operationId: "indexBundles",
  })
  async indexAllBundles(): Promise<void> {
    await this.searchIndexService.indexAllBundles();
    return;
  }
}
