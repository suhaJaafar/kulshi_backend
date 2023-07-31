import { Injectable } from '@nestjs/common';
import { SearchClient, SearchIndex } from 'algoliasearch';
import { Shop } from 'src/shops/entities/shop.entity';
import { AlgoliaShop } from 'src/shops/interface/algolia-shop.interface';

@Injectable()
export class SearchService {
  private shopsIndex: SearchIndex;

  constructor(algoliaClient: SearchClient) {
    this.shopsIndex = algoliaClient.initIndex('shops');
  }

  async searchShops(query: string): Promise<any> {
    return this.shopsIndex.search(query);
  }

  async indexShops(shops: Shop[]): Promise<void> {
    const objectsToSave: AlgoliaShop[] = shops.map((shop) => ({
      id: shop.id.toString(),
      name: shop.name,
      description: shop.description,
      bio: shop.bio,
      active: shop.active,
      createdAt: shop.createdAt,
      updatedAt: shop.updatedAt,
    }));

    await this.shopsIndex.saveObjects(objectsToSave);
  }

  async removeShop(shopId: string): Promise<void> {
    await this.shopsIndex.deleteObject(shopId);
  }
}
