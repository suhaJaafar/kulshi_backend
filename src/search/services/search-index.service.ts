import { Injectable, Logger } from "@nestjs/common";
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
import {
  BundleIndex,
  ServiceIndex,
  ShopIndex,
} from "@app/dto/search-index.dto";
import { KulGeolocation } from "@app/entities/kul-geolocation.entity";

@Injectable()
export class SearchIndexService {
  private readonly logger = new Logger(SearchIndexService.name);
  private shopsIndex: SearchIndex;
  private servicesIndex: SearchIndex;
  private bundlesIndex: SearchIndex;
  private faqsIndex: SearchIndex;

  constructor(
    algoliaService: AlgoliaService,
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
    const allShops = await this.shopsService.find({
      where: { active: true },
    });
    const objectsToSave: ShopIndex[] = allShops.map(ShopIndex.fromEntity);

    await this.shopsIndex.clearObjects();
    await this.shopsIndex.saveObjects(objectsToSave);
  }

  async insertOrUpdateShopIndex(shop: Shop): Promise<void> {
    if (!shop) return;
    const indexObject = ShopIndex.fromEntity(shop);
    await this.shopsIndex.saveObject(indexObject);
  }

  async removeShopIndex(shop: Shop): Promise<void> {
    if (!shop) return;
    await this.shopsIndex.deleteObject(shop.id);
  }

  //service search methods

  async indexAllServices(): Promise<void> {
    const allServices = await this.servicesService.find({
      loadEagerRelations: false,
      relations: {
        shop: {
          location: true,
        },
      },
      select: {
        id: true,
        name: true,
        description: true,
        summary: true,
        active: true,
        shop: {
          id: true,
          active: true,
          location: {
            point: true as any,
          },
        },
      },
      where: {
        active: true,
        shop: {
          active: true,
        },
      },
    });
    const objectsToSave = allServices
      .map((service) => ServiceIndex.fromEntity(service, service.shop.location))
      .filter(Boolean) as IServiceIndex[];

    await this.servicesIndex.clearObjects();
    if (objectsToSave.length) {
      await this.servicesIndex.saveObjects(objectsToSave);
    }
  }

  async insertOrUpdateServiceIndex(
    service: Service,
    location?: KulGeolocation,
  ): Promise<void> {
    const objectToSave = ServiceIndex.fromEntity(service, location);
    await this.servicesIndex.saveObject(objectToSave);
  }

  async insertOrUpdateServices(
    services: Service[],
    location?: KulGeolocation,
  ): Promise<void> {
    const objectsToSave = services.map((service) => {
      return ServiceIndex.fromEntity(service, location);
    });
    if (objectsToSave.length) {
      await this.servicesIndex.saveObjects(objectsToSave);
    }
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
    const allBundles = await this.bundlesService.find({
      loadEagerRelations: false,
      relations: {
        shop: {
          location: true,
        },
      },
      select: {
        id: true,
        name: true,
        description: true,
        price: true,
        active: true,
        shop: {
          id: true,
          location: {
            point: true as any,
          },
        },
      },
      where: {
        active: true,
        shop: {
          active: true,
        },
      },
    });
    const objectsToSave = allBundles
      .map((bundle) => {
        return BundleIndex.fromEntity(bundle, bundle.shop.location);
      })
      .filter(Boolean) as IBundleIndex[];

    await this.bundlesIndex.clearObjects();
    if (objectsToSave.length) {
      await this.bundlesIndex.saveObjects(objectsToSave);
    }
  }

  async insertOrUpdateBundleIndex(
    bundle: Bundle,
    location?: KulGeolocation,
  ): Promise<void> {
    const objectToSave = BundleIndex.fromEntity(bundle, location);
    await this.bundlesIndex.saveObject(objectToSave);
  }
  async insertOrUpdateBundles(
    bundles: Bundle[],
    location?: KulGeolocation,
  ): Promise<void> {
    const objectsToSave = bundles.map((bundle) => {
      return BundleIndex.fromEntity(bundle, location);
    });
    if (objectsToSave.length) {
      await this.bundlesIndex.saveObjects(objectsToSave);
    }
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
