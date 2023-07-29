import {
  BadRequestException,
  ConflictException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { Category } from './entities/category.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Image } from '../images/entities/image.entity';
import { FindCategoriesQueryDto } from './dto/find-categories-query.dto';
import { getPaginationOptions } from '../common/utils/pagination.util';
// import { index as algoliaIndex, index } from '../algolia/algolia.provider';
import * as dotenv from 'dotenv';
import { AlgoliaService } from 'src/algolia/algolia.service';

@Injectable()
export class CategoriesService {
  constructor(
    @InjectRepository(Category)
    private categoryRepository: Repository<Category>,
    @InjectRepository(Image)
    private imageRepository: Repository<Image>,
    private readonly algoliaService: AlgoliaService,
  ) {}

  async findAll(
    params: FindCategoriesQueryDto = {},
  ): Promise<FindManyResponse<Category>> {
    const options = getPaginationOptions<Category>(params);
    options.relations = ['image'];
    const [data, total] = await this.categoryRepository.findAndCount(options);
    return { data, total };
  }

  async findOneById(id: number): Promise<Category> {
    const category = await this.categoryRepository.findOne({
      where: { id },
      relations: ['image'],
    });
    if (!category) throw new NotFoundException();
    return category;
  }

  async create(createCategoryDto: CreateCategoryDto): Promise<Category> {
    const { imageId, ...rest } = createCategoryDto;

    const image = await this.imageRepository.findOne({
      where: { id: imageId },
    });
    if (!image) {
      throw new BadRequestException('Image not found');
    }

    const newCategory = this.categoryRepository.create({
      ...rest,
      image,
    });

    try {
      return await this.categoryRepository.save(newCategory);
    } catch (err) {
      const pgUniqueViolationCode = '23505';
      if (err.code === pgUniqueViolationCode) {
        throw new ConflictException();
      }
      throw new InternalServerErrorException();
    }
  }

  async updateById(
    id: number,
    updateCategoryDto: UpdateCategoryDto,
  ): Promise<Category> {
    const category = await this.findOneById(id);
    if (!category) throw new NotFoundException();
    const updatedCategory = this.categoryRepository.merge(
      category,
      updateCategoryDto,
    );
    return this.categoryRepository.save(updatedCategory);
  }

  async removeById(id: number): Promise<void> {
    const category = await this.findOneById(id);
    if (!category) throw new NotFoundException();
    await this.categoryRepository.remove(category);
    return;
  }

  async indexCategoriesToAlgolia(categories: Category[]): Promise<void> {
    try {
      await this.algoliaService.indexCategories(categories);
    } catch (error) {
      console.error('Error:', JSON.stringify(error));
    }
  }
}
