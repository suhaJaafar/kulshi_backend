import { Injectable } from "@nestjs/common";
import { SearchIndex } from "algoliasearch";
import { Bundle } from "@app/entities/bundle.entity";
import { Service } from "@app/entities/service.entity";
import { Shop } from "@app/entities/shop.entity";
import { AlgoliaService } from "@app/vendors/algolia";
import { ShopsService } from "@app/services/shops.service";
import { ServicesService } from "@app/services/services.service";
import { BundlesService } from "@app/services/bundles.service";
import { FaqService } from "@app/services/faq.service";
import { Faq } from "@app/entities/faq.entity";

@Injectable()
export class SearchIndexService {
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

  async indexAllShops(): Promise<void> {
    const allShops = await this.shopsService.find();
    const objectsToSave: Shop[] = allShops.map((shop) =>
      Object.assign(new Shop(), {
        objectID: shop.id,
        name: shop.name,
        description: shop.description,
        bio: shop.bio,
        active: shop.active,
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
      active: shop.active,
    };
    await this.shopsIndex.saveObject(objectToSave);
  }

  async removeShopIndex(shop: Shop): Promise<void> {
    if (!shop) return;
    await this.shopsIndex.deleteObject(shop.id);
  }

  //service search methods

  async indexAllServices(): Promise<void> {
    const allServices = await this.servicesService.find();
    const objectsToSave: Service[] = allServices.map((service) =>
      Object.assign(new Service(), {
        objectID: service.id.toString(),
        name: service.name,
        description: service.description,
        summary: service.summary,
        active: service.active,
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
      active: service.active,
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

  async indexAllBundles(): Promise<void> {
    const allBundles = await this.bundlesService.find();
    const objectsToSave: Bundle[] = allBundles.map((bundle) =>
      Object.assign(new Bundle(), {
        objectID: bundle.id.toString(),
        name: bundle.name,
        description: bundle.description,
        price: bundle.price,
        active: bundle.active,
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
      active: bundle.active,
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

  async indexAllFAQs(): Promise<void> {
    const allFAQs = await this.faqsService.find();
    const objectsToSave: Faq[] = allFAQs.map((faq) =>
      Object.assign(new Faq(), {
        objectID: faq.id.toString(),
        question: faq.question,
        answer: faq.answer,
      }),
    );

    await this.faqsIndex.clearObjects();
    await this.faqsIndex.saveObjects(objectsToSave);
  }

  async insertOrUpdateFAQIndex(faq: Faq): Promise<void> {
    const objectToSave: any = {
      objectID: faq.id.toString(),
      question: faq.question,
      answer: faq.answer,
    };
    await this.faqsIndex.saveObject(objectToSave);
  }

  async removeFAQIndex(faq: Faq): Promise<void> {
    await this.faqsIndex.deleteObject(faq.id.toString());
  }

  async removeFAQIndexInBatch(faq: Faq[]): Promise<void> {
    await this.faqsIndex.deleteObjects(faq.map((faq) => faq.id.toString()));
  }
}
