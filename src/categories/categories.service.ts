import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { Category } from './entities/category.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { KulImage } from '../images/entities/kul-image.entity';
import { FindCategoriesQueryDto } from './dto/find-categories-query.dto';
import { getPaginationOptions } from '../common/utils/pagination.util';
import { conflictBoundary } from '../common/utils/error-boundaries.util';

@Injectable()
export class CategoriesService {
  constructor(
    @InjectRepository(Category)
    private categoryRepository: Repository<Category>,
    @InjectRepository(KulImage)
    private imageRepository: Repository<KulImage>,
  ) {}

  /** Find all categories */
  async findAll(
    params: FindCategoriesQueryDto = {},
  ): Promise<FindManyResponse<Category>> {
    const { offset = 0, limit = 10 } = params;
    const options = getPaginationOptions<Category>(params);

    options.skip = offset;
    options.take = limit;

    const [data, total] = await this.categoryRepository.findAndCount(options);
    return { data, total, offset, limit };
  }

  /** Find all categories by ids */
  async findAllByIds(ids: number[]): Promise<Category[]> {
    return await this.categoryRepository.find({
      where: { id: In(ids) },
    });
  }

  /** Find one category by id */
  findOneById(id: number): Promise<Category | null> {
    return this.categoryRepository.findOneBy({ id });
  }

  /** Find one category by name */
  async create(createCategoryDto: CreateCategoryDto): Promise<Category> {
    const { imageId, ...rest } = createCategoryDto;

    // Get and verify image
    const image = await this.imageRepository.findOne({
      where: { id: imageId },
    });
    if (!image) throw new BadRequestException('Image not found');

    const newCategory = Category.create({
      ...rest,
      image,
    });

    try {
      return await this.categoryRepository.save(newCategory);
    } catch (err) {
      conflictBoundary(err);
      throw new InternalServerErrorException();
    }
  }

  /** Update one category by id */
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
}
