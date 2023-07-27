// import { Injectable, Logger } from '@nestjs/common';
// import { CategoriesService } from './categories.service';
// import { index as algoliaIndex } from '../algolia/algolia.provider';

// @Injectable()
// export class AlgoliaService {
//   constructor(
//     private readonly categoriesService: CategoriesService,
//     private readonly logger: Logger, // Add the logger as a dependency
//   ) {
//     this.indexCategoriesInAlgolia()
//       .then(() => {
//         this.logger.log('Categories indexed to Algolia successfully');
//       })
//       .catch((error) => {
//         this.logger.error('Error indexing categories to Algolia:', error);
//       });
//   }

//   async indexCategoriesInAlgolia(): Promise<void> {
//     const { data: categories } = await this.categoriesService.findAll();
//     const objectsToSave = categories.map((category) => ({
//       objectID: category.id.toString(),
//       ...category,
//     }));

//     await algoliaIndex.saveObjects(objectsToSave);
//     this.logger.log('Categories indexed to Algolia successfully');
//   }
// }
