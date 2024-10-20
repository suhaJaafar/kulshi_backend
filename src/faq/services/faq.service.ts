import { FindManyOptions, FindOneOptions, Repository } from "typeorm";
import { InjectRepository } from "@nestjs/typeorm";
import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  Logger,
  NotFoundException,
} from "@nestjs/common";
import { CreateFaqDto } from "@app/dto/create-faq.dto";
import { UpdateFaqDto } from "@app/dto/update-faq.dto";
import { conflictBoundary, getPaginationResult } from "@app/utils";
import { Faq } from "@app/entities/faq.entity";
import { FindFaqsQueryDto } from "@app/dto/find-faqs-query.dto";
import { CategoriesService } from "@app/services/categories.service";
import { FaqDto } from "@app/dto/faq.dto";
import { Category } from "@app/entities/category.entity";
import { GenericValidationError } from "@app/dto/validation-error.dto";
import { ValidationConstraint } from "@app/enums";

@Injectable()
export class FaqService {
  private readonly logger = new Logger(FaqService.name);

  constructor(
    @InjectRepository(Faq)
    private readonly repo: Repository<Faq>,
    private readonly categoriesService: CategoriesService,
  ) {}

  async create(createFaqDto: CreateFaqDto): Promise<FaqDto> {
    const { categoryId, ...faqData } = createFaqDto;

    const category = await this.categoriesService.findOneById(categoryId);
    if (!category) {
      throw new BadRequestException(
        GenericValidationError.errorFrom<CreateFaqDto>({
          property: "categoryId",
          message: `No category found matching the ID: ${categoryId}`,
          constraint: ValidationConstraint.Exists,
        }),
      );
    }

    const faq = this.repo.create({
      ...faqData,
      category,
    });

    const saved = await this.repo.save(faq);
    return FaqDto.fromEntity(saved);
  }

  async findAll(
    params: FindFaqsQueryDto = {},
  ): Promise<FindManyResponse<FaqDto>> {
    const { offset = 0, limit = 10 } = params;

    const [data, total] = await getPaginationResult<Faq>({
      repo: this.repo,
      select: FaqDto.Select,
      params,
      queryFields: ["id", "question", "answer"],
      filters: {
        category: params.categoryId,
      },
      customQuery: (query) => {
        if (params.categoryId) {
          query.andWhere("query.categoryId = :categoryId", {
            categoryId: params.categoryId,
          });
        }
      },
    });

    return { data: data.map(FaqDto.fromEntity), total, offset, limit };
  }

  findOneById(
    id: number,
    options?: FindOneOptions<Faq>,
  ): Promise<FaqDto | null> {
    return this.repo.findOne({
      select: FaqDto.Select,
      relations: FaqDto.Relations,
      ...options,
      where: { ...options?.where, id },
    });
  }

  find(options?: FindManyOptions<Faq>): Promise<Faq[]> {
    return this.repo.find(options);
  }

  async updateById(id: number, dto: UpdateFaqDto): Promise<FaqDto> {
    const faq = await this.findOneById(id, { select: { id: true } });
    if (!faq) throw new NotFoundException();

    const { categoryId, ...restUpdateData } = dto;

    const changes: Partial<Faq> = { ...restUpdateData };
    if (categoryId !== undefined) {
      const category = await this.categoriesService.findOneById(categoryId, {
        select: { id: true },
      });

      if (!category) {
        throw new BadRequestException(
          GenericValidationError.errorFrom<UpdateFaqDto>({
            property: "categoryId",
            message: `No category found matching the ID: ${categoryId}`,
            constraint: ValidationConstraint.Exists,
          }),
        );
      }
      changes.category = category as Category;
    }

    try {
      await this.repo.save({ id, ...changes });
      return await this.repo
        .findOne({
          where: { id },
          select: FaqDto.Select,
          relations: FaqDto.Relations,
        })
        .then(FaqDto.fromEntity);
    } catch (err) {
      conflictBoundary(err);
      throw new InternalServerErrorException(err);
    }
  }

  async deleteFaq(id: number): Promise<void> {
    const faq = await this.findOneById(id, { select: { id: true } });
    if (!faq) throw new NotFoundException();

    await this.repo.remove(faq as Faq);
    return;
  }
}
