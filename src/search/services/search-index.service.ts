import { Inject, Injectable } from '@nestjs/common';
import { Bundle } from '../../bundles/entities/bundle.entity';
import { Service } from '../../services/entities/service.entity';
import { Shop } from '../../shops/entities/shop.entity';
import { SearchClient, SearchIndex } from 'algoliasearch';
import { ALGOLIA_PROVIDER } from '../search.provider';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

@Injectable()
export class SearchIndexService {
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

    await this.shopsIndex.clearObjects();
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

    await this.servicesIndex.clearObjects();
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

    await this.bundlesIndex.clearObjects();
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
