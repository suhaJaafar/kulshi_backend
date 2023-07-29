import { Injectable } from '@nestjs/common';
import algoliasearch, { SearchClient, SearchIndex } from 'algoliasearch';
import * as dotenv from 'dotenv';
import { Category } from 'src/categories/entities/category.entity';

dotenv.config();

const applicationId = process.env.APPLICATION_ID ?? '';
const adminApiKey = process.env.ADMIN_API_KEY ?? '';

@Injectable()
export class AlgoliaService {
  private algoliaClient: SearchClient;
  private categoriesIndex: SearchIndex;

  constructor() {
    this.algoliaClient = algoliasearch(applicationId, adminApiKey);
    this.categoriesIndex = this.algoliaClient.initIndex('categories');
  }

  async indexCategories(categories: Category[]): Promise<void> {
    const objectsToSave = categories.map((category) => ({
      objectID: category.id.toString(),
      name: category.name,
      description: category.description,
    }));

    await this.categoriesIndex.setSettings({
      searchableAttributes: ['name', 'description'],
    });

    await this.categoriesIndex.saveObjects(objectsToSave);
  }

  async searchCategories(query: string): Promise<any> {
    return this.categoriesIndex.search(query);
  }
}
