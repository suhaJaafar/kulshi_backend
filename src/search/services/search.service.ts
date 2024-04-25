import { Injectable } from "@nestjs/common";
import { SearchIndex } from "algoliasearch";
import { In } from "typeorm";
import { FindManyBundlesDto } from "@app/dto/find-bundles-query.dto";
import { FindManyShopsDto } from "@app/dto/find-shops-query.dto";
import { FindManyServicesDto } from "@app/dto/find-services-query.dto";
import {
  SearchQueryDto,
  SearchQueryLocationDto,
} from "@app/dto/search-query.dto";
import { AlgoliaService } from "@app/vendors/algolia";
import { ShopsService } from "@app/services/shops.service";
import { ServicesService } from "@app/services/services.service";
import { BundlesService } from "@app/services/bundles.service";
import { FindManyFaqsDto } from "@app/dto/find-faqs-query.dto";
import { Faq } from "@app/entities/faq.entity";
import { FaqService } from "@app/services/faq.service";
import { GetShopsDto } from "@app/dto/get-shops.dto";
import { BundleDto } from "@app/dto/bundle.dto";
import { ServiceDto } from "@app/dto/service.dto";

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
    radius: aroundRadius = 5000,
  }: SearchQueryLocationDto): Promise<FindManyShopsDto> {
    let aroundLatLng: string | undefined;
    // Add geolocation parameters only if both lat and lng are provided
    if (lat !== undefined && lng !== undefined) {
      aroundLatLng = `${lat},${lng}`;
    }
    const page = offset < limit ? 0 : Math.floor(offset / limit);
    const result = await this.shopsIndex.search<GetShopsDto>(query, {
      page,
      facetFilters: ["active:true"],
      hitsPerPage: limit,
      aroundLatLng,
      aroundRadius,
    });

    const listOfIDs = result.hits.map((hit) => hit.objectID);

    const data = await this.shopsService.find({
      where: { id: In(listOfIDs) },
      select: GetShopsDto.Select,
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
      data: data.map(GetShopsDto.fromEntity),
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
    radius: aroundRadius = 5000,
  }: SearchQueryLocationDto): Promise<FindManyServicesDto> {
    let aroundLatLng: string | undefined;
    // Add geolocation parameters only if both lat and lng are provided
    if (lat !== undefined && lng !== undefined) {
      aroundLatLng = `${lat},${lng}`;
    }
    const page = offset < limit ? 0 : Math.floor(offset / limit);
    const result = await this.servicesIndex.search<ServiceDto>(query, {
      page,
      facetFilters: ["active:true"],
      hitsPerPage: limit,
      aroundLatLng,
      aroundRadius,
    });

    const listOfIDs = result.hits.map((hit) => hit.objectID);

    const data = await this.servicesService.find({
      where: { id: In(listOfIDs) },
      select: ServiceDto.Select,
      relations: ServiceDto.Relations,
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
      data: data.map(ServiceDto.fromEntity),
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
    radius: aroundRadius = 5000,
  }: SearchQueryLocationDto): Promise<FindManyBundlesDto> {
    let aroundLatLng: string | undefined;
    // Add geolocation parameters only if both lat and lng are provided
    if (lat !== undefined && lng !== undefined) {
      aroundLatLng = `${lat},${lng}`;
    }
    const page = offset < limit ? 0 : Math.floor(offset / limit);
    const result = await this.bundlesIndex.search<BundleDto>(query, {
      page,
      facetFilters: ["active:true"],
      hitsPerPage: limit,
      aroundLatLng,
      aroundRadius,
    });

    const listOfIDs = result.hits.map((hit) => hit.objectID);

    const data = await this.bundlesService.find({
      where: { id: In(listOfIDs) },
      select: BundleDto.Select,
      relations: BundleDto.Relations,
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
      data: data.map(BundleDto.fromEntity),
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
