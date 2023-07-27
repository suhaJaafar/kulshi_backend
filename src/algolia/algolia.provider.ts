import { Injectable, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import algoliasearch, { SearchClient, SearchIndex } from 'algoliasearch';
import * as dotenv from 'dotenv';
import { Category } from 'src/categories/entities/category.entity';
import { Repository } from 'typeorm';

dotenv.config();

const applicationId = process.env.APPLICATION_ID ?? '';
const adminApiKey = process.env.ADMIN_API_KEY ?? '';

@Injectable()
export class AlgoliaService {
  algoliaClient: SearchClient;
  categoriesIndex: SearchIndex;
  constructor(
    @InjectRepository(Category)
    private readonly categoryRepository: Repository<Category>,
  ) {
    this.algoliaClient = algoliasearch(applicationId, adminApiKey);
    this.categoriesIndex = this.algoliaClient.initIndex('categories');
  }

  async indexCategoriesInAlgolia(categories: Category[]): Promise<void> {
    const objectsToSave = categories.map((category) => ({
      id: category.id.toString(),
      name: category.name,
      description: category.description,
    }));
    await this.categoriesIndex.setSettings({
      searchableAttributes: ['name', 'description'],
    });

    await this.categoriesIndex.saveObjects(objectsToSave, {
      requestOptions: { apiKey: adminApiKey },
    });
  }

  // async onModuleInit() {
  //   const categories = await this.categoryRepository.find();
  //   await this.indexCategoriesInAlgolia(categories);
  // }
}

// const categories = await this.categoryRepository.find();
// const objectsToSave = categories.map((category) => ({
//   objectID: category.id.toString(),
//   ...category,
// }));
