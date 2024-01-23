import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from "@nestjs/common";
import { In, Repository } from "typeorm";
import { InjectRepository } from "@nestjs/typeorm";
import { CreateCategoryDto } from "@app/dto/create-category.dto";
import { UpdateCategoryDto } from "@app/dto/update-category.dto";
import { Category } from "@app/entities/category.entity";
import { KulImage } from "@app/entities/kul-image.entity";
import { FindCategoriesQueryDto } from "@app/dto/find-categories-query.dto";
import { conflictBoundary, getPaginationResult } from "@app/utils";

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
    const { offset = 0, limit = 10, sortByViews } = params;
    const [data, total] = await getPaginationResult<Category>({
      repo: this.categoryRepository,
      params,
      queryFields: ["name", "description", "keywords"],
      customQuery: (query) => {
        if (sortByViews) {
          query.addOrderBy("query.viewCount", "DESC");
        }
      },
      filters: {
        usedFor: params.usedFor,
      },
    });
    const response: FindManyResponse<Category> = { data, total, offset };
    if (limit) response.limit = limit;
    return response;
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
    const { imageId, usedFor, ...rest } = createCategoryDto;

    // Get and verify image
    const image = await this.imageRepository.findOne({
      where: { id: imageId },
    });
    if (!image) throw new BadRequestException("Image not found");

    const newCategory = Category.create({
      ...rest,
      image,
      usedFor,
      viewCount: 0,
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
    { imageId, ...dto }: UpdateCategoryDto,
  ): Promise<Category> {
    const category = await this.findOneById(id);
    if (!category) throw new NotFoundException();

    if (imageId !== undefined) {
      const image = await this.imageRepository.findOne({
        where: { id: imageId },
      });
      if (!image) throw new BadRequestException("Image not found");
      category.image = image;
    }

    const updatedCategory = this.categoryRepository.merge(category, dto);
    return this.categoryRepository.save(updatedCategory);
  }

  async removeById(id: number): Promise<void> {
    const category = await this.findOneById(id);
    if (!category) throw new NotFoundException();
    await this.categoryRepository.remove(category);
    return;
  }
}
