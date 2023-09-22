import { Inject, Injectable } from '@nestjs/common';
import { SearchClient, SearchIndex } from 'algoliasearch';
import { Shop } from 'src/shops/entities/shop.entity';
import { ALGOLIA_PROVIDER } from '../search.provider';
import { In, Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { Service } from 'src/services/entities/service.entity';
import { Bundle } from 'src/bundles/entities/bundle.entity';
import { FindManyBundlesDto } from 'src/bundles/dto/find-bundles-query.dto';
import { FindManyShopsDto } from 'src/shops/dto/find-shops-query.dto';
import { FindManyServicesDto } from 'src/services/dto/find-services-query.dto';
import { SearchQueryDto } from '../dto/search-query.dto';

@Injectable()
export class SearchService {
  private shopsIndex: SearchIndex;
  private servicesIndex: SearchIndex;
  private bundlesIndex: SearchIndex;

  constructor(
    @Inject(ALGOLIA_PROVIDER) algoliaClient: SearchClient,
    @InjectRepository(Shop)
    private readonly shopRepository: Repository<Shop>,
    @InjectRepository(Service)
    private readonly serviceRepository: Repository<Service>,
    @InjectRepository(Bundle)
    private readonly bundleRepository: Repository<Bundle>,
  ) {
    this.shopsIndex = algoliaClient.initIndex('shops');
    this.servicesIndex = algoliaClient.initIndex('services');
    this.bundlesIndex = algoliaClient.initIndex('bundles');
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

    const data = await this.shopRepository.find({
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

    const data = await this.serviceRepository.find({
      where: { id: In(listOfIDs) },
      relations: ['unit'],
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

    const data = await this.bundleRepository.find({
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
