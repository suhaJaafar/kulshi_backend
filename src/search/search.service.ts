import { Inject, Injectable } from '@nestjs/common';
import { SearchClient, SearchIndex } from 'algoliasearch';
import { Shop } from 'src/shops/entities/shop.entity';
import { ALGOLIA_PROVIDER } from './search.provider';
import { In, Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { Service } from 'src/services/entities/service.entity';
import { Bundle } from 'src/bundles/entities/bundle.entity';
import { FindManyBundlesDto } from 'src/bundles/dto/find-bundles-query.dto';
import { FindManyShopsDto } from 'src/shops/dto/find-shops-query.dto';
import { FindManyServicesDto } from 'src/services/dto/find-services-query.dto';
import { SearchQueryDto } from './dto/search-query.dto';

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

  async indexShop(shop: Shop): Promise<void> {
    if (!shop) return;
    const objectToSave: any = {
      objectID: shop.id,
      name: shop.name,
      description: shop.description,
      bio: shop.bio,
    };
    await this.shopsIndex.setSettings({
      searchableAttributes: ['name', 'description', 'bio'],
    });
    await this.shopsIndex.saveObject(objectToSave);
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
      offset: offset * limit,
      limit: limit,
    };
  }

  async indexAllShops(): Promise<void> {
    const allShops = await this.shopRepository.find();
    const objectsToSave: Shop[] = allShops.map((shop) =>
      Object.assign(new Shop(), {
        objectID: shop.id,
        name: shop.name,
        description: shop.description,
        bio: shop.bio,
      }),
    );

    await this.shopsIndex.saveObjects(objectsToSave);
  }

  async insertOrUpdateShopIndex(shop: Shop): Promise<void> {
    if (!shop) return;
    const objectToSave: any = {
      objectID: shop.id,
      name: shop.name,
      description: shop.description,
      bio: shop.bio,
    };
    await this.shopsIndex.saveObject(objectToSave);
  }

  async removeShopIndex(shop: Shop): Promise<void> {
    if (!shop) return;
    await this.shopsIndex.deleteObject(shop.id);
  }

  //service search methods

  async indexService(service: Service): Promise<void> {
    const objectToSave: any = {
      objectID: service.id.toString(),
      name: service.name,
      description: service.description,
      summary: service.summary,
    };
    await this.servicesIndex.setSettings({
      searchableAttributes: ['name', 'description', 'summary'],
    });
    await this.servicesIndex.saveObject(objectToSave);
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
      offset: offset * limit,
      limit: limit,
    };
  }

  async indexAllServices(): Promise<void> {
    const allServices = await this.serviceRepository.find();
    const objectsToSave: Service[] = allServices.map((service) =>
      Object.assign(new Service(), {
        objectID: service.id.toString(),
        name: service.name,
        description: service.description,
        summary: service.summary,
      }),
    );

    await this.servicesIndex.saveObjects(objectsToSave);
  }

  async insertOrUpdateServiceIndex(service: Service): Promise<void> {
    const objectToSave: any = {
      objectID: service.id.toString(),
      name: service.name,
      description: service.description,
      summary: service.summary,
    };
    await this.servicesIndex.saveObject(objectToSave);
  }

  async removeServiceIndex(service: Service): Promise<void> {
    await this.servicesIndex.deleteObject(service.id.toString());
  }

  async removeServiceIndexInBatch(services: Service[]): Promise<void> {
    await this.servicesIndex.deleteObjects(
      services.map((service) => service.id.toString()),
    );
  }

  //bundles search methods

  async indexBundle(bundle: Bundle): Promise<void> {
    const objectToSave: any = {
      objectID: bundle.id.toString(),
      name: bundle.name,
      description: bundle.description,
      price: bundle.price.toString(),
    };
    await this.bundlesIndex.setSettings({
      searchableAttributes: ['name', 'description', 'price'],
    });
    await this.bundlesIndex.saveObject(objectToSave);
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
      offset: offset * limit,
      limit: limit,
    };
  }

  async indexAllBundles(): Promise<void> {
    const allBundles = await this.bundleRepository.find();
    const objectsToSave: Bundle[] = allBundles.map((bundle) =>
      Object.assign(new Bundle(), {
        objectID: bundle.id.toString(),
        name: bundle.name,
        description: bundle.description,
        price: bundle.price,
      }),
    );

    await this.bundlesIndex.saveObjects(objectsToSave);
  }

  async insertOrUpdateBundleIndex(bundle: Bundle): Promise<void> {
    const objectToSave: any = {
      objectID: bundle.id.toString(),
      name: bundle.name,
      description: bundle.description,
      price: bundle.price,
    };
    await this.bundlesIndex.saveObject(objectToSave);
  }

  async removeBundleIndex(bundle: Bundle): Promise<void> {
    await this.bundlesIndex.deleteObject(bundle.id.toString());
  }

  async removeBundleIndexInBatch(bundles: Bundle[]): Promise<void> {
    await this.bundlesIndex.deleteObjects(
      bundles.map((bundle) => bundle.id.toString()),
    );
  }
}
