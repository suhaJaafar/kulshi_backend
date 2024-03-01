import { Injectable } from "@nestjs/common";
import { SearchIndex } from "algoliasearch";
import { In } from "typeorm";
import { Shop } from "@app/entities/shop.entity";
import { Service } from "@app/entities/service.entity";
import { Bundle } from "@app/entities/bundle.entity";
import { FindManyBundlesDto } from "@app/dto/find-bundles-query.dto";
import { FindManyShopsDto } from "@app/dto/find-shops-query.dto";
import { FindManyServicesDto } from "@app/dto/find-services-query.dto";
import { SearchQueryDto, SearchQueryLocationDto } from "@app/dto/search-query.dto";
import { AlgoliaService } from "@app/vendors/algolia";
import { ShopsService } from "@app/services/shops.service";
import { ServicesService } from "@app/services/services.service";
import { BundlesService } from "@app/services/bundles.service";
import { FindManyFaqsDto } from "@app/dto/find-faqs-query.dto";
import { Faq } from "@app/entities/faq.entity";
import { FaqService } from "@app/services/faq.service";

@Injectable()
export class SearchService {
  private shopsIndex: SearchIndex;
  private servicesIndex: SearchIndex;
  private bundlesIndex: SearchIndex;
  private faqsIndex: SearchIndex;

  constructor(
    private readonly algoliaService: AlgoliaService,
    private readonly shopsService: ShopsService,
    private readonly servicesService: ServicesService,
    private readonly bundlesService: BundlesService,
    private readonly faqsService: FaqService,
  ) {
    this.shopsIndex = algoliaService.initIndex("shops");
    this.servicesIndex = algoliaService.initIndex("services");
    this.bundlesIndex = algoliaService.initIndex("bundles");
    this.faqsIndex = algoliaService.initIndex("faqs");
  }

  async searchShops({
    query,
    offset = 0,
    limit = 10,
    lat,
    lng, 
    radius = 5000,
  }: SearchQueryLocationDto): Promise<FindManyShopsDto> {
    const page = offset < limit ? 0 : Math.floor(offset / limit);
    const searchParams: any = {
      page,
      facetFilters: ["active:true"],
      hitsPerPage: limit,
    };
    // Add geolocation parameters only if both lat and lng are provided
    if (lat !== undefined && lng !== undefined) {
      searchParams.aroundLatLng = `${lat},${lng}`;
      if (radius !== undefined) {
        searchParams.aroundRadius = radius;
      }
    }
    const result = await this.shopsIndex.search<Shop>(query, searchParams);  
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
    lat,
    lng, 
    radius,
  }: SearchQueryLocationDto): Promise<FindManyServicesDto> {
    const page = offset < limit ? 0 : Math.floor(offset / limit);
    const searchParams: any = {
      page,
      facetFilters: ["active:true"],
      hitsPerPage: limit,
    };
    // Add geolocation parameters only if both lat and lng are provided
    if (lat !== undefined && lng !== undefined) {
      searchParams.aroundLatLng = `${lat},${lng}`;
      if (radius !== undefined) {
        searchParams.aroundRadius = radius;
      }
    }
    const result = await this.servicesIndex.search<Service>(query, searchParams); 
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
    lat,
    lng, 
    radius,
  }: SearchQueryLocationDto): Promise<FindManyBundlesDto> {
    const page = offset < limit ? 0 : Math.floor(offset / limit);
    const searchParams: any = {
      page,
      facetFilters: ["active:true"],
      hitsPerPage: limit,
    };
    // Add geolocation parameters only if both lat and lng are provided
    if (lat !== undefined && lng !== undefined) {
      searchParams.aroundLatLng = `${lat},${lng}`;
      if (radius !== undefined) {
        searchParams.aroundRadius = radius;
      }
    }
    const result = await this.bundlesIndex.search<Bundle>(query, searchParams); 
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

  async searchFAQs({
    query,
    offset = 0,
    limit = 10,
  }: SearchQueryDto): Promise<FindManyFaqsDto> {
    const page = offset < limit ? 0 : Math.floor(offset / limit);
    const result = await this.faqsIndex.search<Faq>(query, {
      page,
      hitsPerPage: limit,
    });

    const listOfIDs = result.hits.map((hit) => hit.objectID);

    const data = await this.faqsService.find({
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
