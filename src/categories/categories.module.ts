import { Module } from '@nestjs/common';
import { CategoriesService } from './categories.service';
import { CategoriesController } from './categories.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Category } from './entities/category.entity';
import { Image } from '../images/entities/image.entity';
import { AlgoliaService } from 'src/algolia/algolia.provider';

@Module({
  imports: [TypeOrmModule.forFeature([Category, Image])],
  controllers: [CategoriesController],
  providers: [CategoriesService, AlgoliaService],
  exports: [AlgoliaService],
})
export class CategoriesModule {}
