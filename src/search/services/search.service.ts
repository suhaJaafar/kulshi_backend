import { Injectable } from "@nestjs/common";
import { SearchIndex } from "algoliasearch";
import { Shop } from "src/shops/entities/shop.entity";
import { In } from "typeorm";
import { Service } from "src/services/entities/service.entity";
import { Bundle } from "src/bundles/entities/bundle.entity";
import { FindManyBundlesDto } from "src/bundles/dto/find-bundles-query.dto";
import { FindManyShopsDto } from "src/shops/dto/find-shops-query.dto";
import { FindManyServicesDto } from "src/services/dto/find-services-query.dto";
import { SearchQueryDto } from "../dto/search-query.dto";
import { AlgoliaService } from "../../external-vendors/algolia/algolia.service";
import { ShopsService } from "../../shops/shops.service";
import { ServicesService } from "../../services/services.service";
import { BundlesService } from "../../bundles/bundles.service";

@Injectable()
export class SearchService {
  private shopsIndex: SearchIndex;
  private servicesIndex: SearchIndex;
  private bundlesIndex: SearchIndex;

  constructor(
    private readonly algoliaService: AlgoliaService,
    private readonly shopsService: ShopsService,
    private readonly servicesService: ServicesService,
    private readonly bundlesService: BundlesService,
  ) {
    this.shopsIndex = algoliaService.initIndex("shops");
    this.servicesIndex = algoliaService.initIndex("services");
    this.bundlesIndex = algoliaService.initIndex("bundles");
  }

  async searchShops({
    query,
    offset = 0,
    limit = 10,
  }: SearchQueryDto): Promise<FindManyShopsDto> {
    const page = offset < limit ? 0 : Math.floor(offset / limit);
    const result = await this.shopsIndex.search<Shop>(query, {
      page,
      hitsPerPage: limit,
    });

    const listOfIDs = result.hits.map((hit) => hit.objectID);

    const data = await this.shopsService.find({
      where: { id: In(listOfIDs) },
    });

    if (!data.length) {
      return {
        data: [],
        total: 0,
        offset,
        limit,
      };
    }
    return {
      data,
      total: result.nbHits,
      offset,
      limit,
    };
  }

  async searchServices({
    query,
    offset = 0,
    limit = 10,
  }: SearchQueryDto): Promise<FindManyServicesDto> {
    const page = offset < limit ? 0 : Math.floor(offset / limit);
    const result = await this.servicesIndex.search<Service>(query, {
      page,
      hitsPerPage: limit,
    });

    const listOfIDs = result.hits.map((hit) => hit.objectID);

    const data = await this.servicesService.find({
      where: { id: In(listOfIDs) },
      relations: ["unit"],
    });

    if (!data.length) {
      return {
        data: [],
        total: 0,
        offset,
        limit,
      };
    }
    return {
      data,
      total: result.nbHits,
      offset,
      limit,
    };
  }

  async searchBundles({
    query,
    offset = 0,
    limit = 10,
  }: SearchQueryDto): Promise<FindManyBundlesDto> {
    const page = offset < limit ? 0 : Math.floor(offset / limit);
    const result = await this.bundlesIndex.search<Bundle>(query, {
      page,
      hitsPerPage: limit,
    });

    const listOfIDs = result.hits.map((hit) => hit.objectID);

    const data = await this.bundlesService.find({
      where: { id: In(listOfIDs) },
    });

    if (!data.length) {
      return {
        data: [],
        total: 0,
        offset,
        limit,
      };
    }
    return {
      data,
      total: result.nbHits,
      offset,
      limit,
    };
  }
}
