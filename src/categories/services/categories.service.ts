import { CategoryDto } from "@app/dto/category.dto";
import { CreateCategoryDto } from "@app/dto/create-category.dto";
import { FindCategoriesQueryDto } from "@app/dto/find-categories-query.dto";
import { UpdateCategoryDto } from "@app/dto/update-category.dto";
import { GenericValidationError } from "@app/dto/validation-error.dto";
import { Category } from "@app/entities/category.entity";
import { KulImage } from "@app/entities/kul-image.entity";
import { Shop } from "@app/entities/shop.entity";
import { ViewsService } from "@app/services/views.service";
import { conflictBoundary, getPaginationResult } from "@app/utils";
import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  NotAcceptableException,
  NotFoundException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { FindOneOptions, In, Repository } from "typeorm";

@Injectable()
export class CategoriesService {
  constructor(
    @InjectRepository(Category)
    private repo: Repository<Category>,
    @InjectRepository(KulImage)
    private imageRepo: Repository<KulImage>,
    @InjectRepository(Shop)
    private shopRepo: Repository<Shop>,
    private readonly viewsService: ViewsService,
  ) {}

  /** Find all categories */
  async findAll(
    params: FindCategoriesQueryDto = {},
  ): Promise<FindManyResponse<CategoryDto>> {
    const { offset = 0, limit = 10, sortByViews } = params;

    const [data, total] = await getPaginationResult<Category>({
      repo: this.repo,
      select: CategoryDto.Select,
      params,
      queryFields: ["name", "description", "keywords"],
      filters: {
        usedFor: params.usedFor,
      },
    });
    const categoriesWithViews = await Promise.all(
      data.map(async (category) => {
        const viewData = await this.viewsService.getCategoryViews(category.id);
        return {
          ...CategoryDto.fromEntity(category),
          totalViews: viewData.total,
        };
      }),
    );

    if (sortByViews) {
      categoriesWithViews.sort((a, b) => b.totalViews - a.totalViews);
    }

    const response: FindManyResponse<CategoryDto> = {
      data: categoriesWithViews,
      total,
      offset,
      limit,
    };
    if (limit) response.limit = limit;
    return response;
  }

  /** Find all categories by ids */
  async findAllByIds(ids: number[]): Promise<CategoryDto[]> {
    return await this.repo.find({
      where: { id: In(ids) },
      select: CategoryDto.Select,
      relations: CategoryDto.Relations,
    });
  }

  /** Find one category by id */
  findOneById(
    id: number,
    options?: FindOneOptions<Category>,
  ): Promise<CategoryDto | null> {
    return this.repo.findOne({
      select: CategoryDto.Select,
      relations: CategoryDto.Relations,
      ...options,
      where: { ...options?.where, id },
    });
  }

  async findShopCategories(user: ActiveUserData): Promise<CategoryDto[]> {
    const shop = await this.shopRepo.findOne({
      where: { user: { id: user.sub } },
      relations: { categories: CategoryDto.Relations },
      select: { categories: CategoryDto.Select },
    });
    if (!shop) throw new NotAcceptableException("User is not a shop owner");
    return shop.categories.map(CategoryDto.fromEntity);
  }

  /** Find one category by name */
  async create(createCategoryDto: CreateCategoryDto): Promise<CategoryDto> {
    const { imageId, usedFor, ...rest } = createCategoryDto;

    // Get and verify image
    const image = await this.imageRepo.findOne({
      where: { id: imageId },
    });
    if (!image) {
      throw new BadRequestException(
        GenericValidationError.errorFrom({
          property: "imageId",
          message: "Image not found",
        }),
      );
    }

    const newCategory = Category.create({
      ...rest,
      image,
      usedFor,
      viewCount: 0,
    });

    try {
      const saved = await this.repo.save(newCategory);
      return CategoryDto.fromEntity(saved);
    } catch (err) {
      conflictBoundary(err);
      throw new InternalServerErrorException();
    }
  }

  /** Update one category by id */
  async updateById(
    id: number,
    { imageId, ...dto }: UpdateCategoryDto,
  ): Promise<CategoryDto> {
    const category = await this.findOneById(id, {
      select: { id: true, image: { id: true } },
      relations: { image: true },
    });
    if (!category) throw new NotFoundException();

    const changes: Partial<Category> = { ...dto };
    if (imageId !== undefined) {
      const image = await this.imageRepo.findOne({
        where: { id: imageId },
        select: { id: true },
      });
      if (!image) {
        throw new BadRequestException(
          GenericValidationError.errorFrom({
            property: "imageId",
            message: "Image not found",
          }),
        );
      }
      changes.image = image;
    }

    await this.repo.save({ id: category.id, ...changes });
    const saved = await this.repo.findOneOrFail({
      where: { id: category.id },
      select: CategoryDto.Select,
      relations: CategoryDto.Relations,
    });
    return CategoryDto.fromEntity(saved);
  }

  async removeById(id: number): Promise<void> {
    const category = await this.findOneById(id, {
      relations: { image: true },
      select: { id: true, image: { id: true } },
    });
    if (!category) throw new NotFoundException();
    await this.repo.remove(category as Category);
    return;
  }
}
